// `mfp-<env>-ci-runners` (DEC-1652, 07-devops/ci-cd §5.2): GitHub Actions runners in EC2. A function looks at the queue every
// minute and starts one spot machine per waiting job, up to `max`; the machine runs that job and terminates, so an empty
// queue costs nothing and no job sees what another left behind. The repository is public and the jobs run the code of pull
// requests: the machines have a network of their own, no inbound rule and no AWS role, and refuse jobs of forks.
import { Duration, Stack, type StackProps } from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import { infraFunction } from './paths.ts';
import { retainInProd } from './removal.ts';

/** Ubuntu 24.04, the system of `ubuntu-latest`; public parameter kept by Canonical. */
const IMAGE = '/aws/service/canonical/ubuntu/server/24.04/stable/current/amd64/hvm/ebs-gp3/ami-id';

export class CiRunnersStack extends Stack {
  /**
   * Fixed here and not in the Vpc, which would still look the zones of the account up: the synth of the CI and of
   * deploy-dev has no AWS credentials.
   */
  override get availabilityZones(): string[] {
    return ['a', 'b', 'd'].map((zone) => `${this.region}${zone}`);
  }

  constructor(scope: Construct, id: string, config: EnvConfig, runners: NonNullable<EnvConfig['ciRunners']>, props: StackProps) {
    super(scope, id, props);
    const name = `mfp-${config.name}-ci-runner`;

    // Public subnets with no NAT gateway, which would cost more than the machines. Three zones give spot more room.
    const vpc = new ec2.Vpc(this, 'Network', {
      ipAddresses: ec2.IpAddresses.cidr('10.90.0.0/24'),
      maxAzs: 3,
      natGateways: 0,
      subnetConfiguration: [{ name: 'runners', subnetType: ec2.SubnetType.PUBLIC, cidrMask: 26 }],
      restrictDefaultSecurityGroup: false,
    });
    const group = new ec2.SecurityGroup(this, 'Machines', { vpc, description: 'CI runners: nothing comes in, only web goes out', allowAllOutbound: false });
    group.addEgressRule(ec2.Peer.anyIpv4(), ec2.Port.tcp(443), 'GitHub, Maven, Google');
    group.addEgressRule(ec2.Peer.anyIpv4(), ec2.Port.tcp(80), 'Ubuntu packages');

    const token = secretsmanager.Secret.fromSecretNameV2(this, 'GithubToken', runners.tokenSecretName);
    const launcher = new lambda.Function(this, 'Launcher', {
      functionName: `${name}-launcher`,
      runtime: lambda.Runtime.NODEJS_26_X,
      architecture: lambda.Architecture.ARM_64,
      tracing: lambda.Tracing.ACTIVE,
      code: lambda.Code.fromAsset(infraFunction('ci-runners')),
      handler: 'index.handler',
      memorySize: 256,
      timeout: Duration.seconds(55),
      logGroup: new logs.LogGroup(this, 'LauncherLogs', {
        logGroupName: `/aws/lambda/${name}-launcher`,
        retention: config.observability.logRetentionDays,
        removalPolicy: retainInProd(config),
      }),
      environment: {
        NAME: name,
        REPOSITORY: runners.repository,
        WORKFLOWS: runners.workflows.join(','),
        LABEL: runners.label,
        MAX_RUNNERS: String(runners.max),
        INSTANCE_TYPES: runners.instanceTypes.join(','),
        SUBNETS: vpc.publicSubnets.map(({ subnetId }) => subnetId).join(','),
        SECURITY_GROUP: group.securityGroupId,
        IMAGE: `resolve:ssm:${IMAGE}`,
        TOKEN_SECRET: runners.tokenSecretName,
        // The tags every resource carries (07-devops/infra-como-codigo §5): CloudFormation does not create the machines.
        TAGS: JSON.stringify(
          Object.entries({
            project: 'myfamilypal', env: config.name, component: 'platform', layer: 'service',
            'data-classification': 'internal', 'managed-by': 'cdk', repo: 'myfamilypal',
          }).map(([Key, Value]) => ({ Key, Value })),
        ),
      },
    });
    token.grantRead(launcher);

    const arn = (resource: string) => `arn:${this.partition}:ec2:${this.region}:${this.account}:${resource}`;
    const allow = (statement: iam.PolicyStatementProps) => launcher.addToRolePolicy(new iam.PolicyStatement(statement));
    allow({ actions: ['ec2:DescribeInstances'], resources: ['*'] });
    allow({ actions: ['ssm:GetParameters'], resources: [`arn:${this.partition}:ssm:${this.region}::parameter${IMAGE}`] });
    // No iam:PassRole anywhere: a machine cannot be given an AWS role.
    allow({
      sid: 'StartMachine',
      actions: ['ec2:RunInstances'],
      resources: [arn('instance/*')],
      conditions: { StringEquals: { 'aws:RequestTag/Name': name, 'ec2:InstanceType': [...runners.instanceTypes], 'ec2:MetadataHttpTokens': 'required' } },
    });
    allow({
      sid: 'StartMachineIn',
      actions: ['ec2:RunInstances'],
      resources: [
        ...vpc.publicSubnets.map(({ subnetId }) => arn(`subnet/${subnetId}`)),
        arn(`security-group/${group.securityGroupId}`),
        arn('network-interface/*'),
        arn('volume/*'),
      ],
    });
    allow({
      sid: 'StartMachineFrom',
      actions: ['ec2:RunInstances'],
      resources: [`arn:${this.partition}:ec2:${this.region}::image/*`],
      // Canonical, by account or by the alias of the images AWS lists as verified.
      conditions: { StringEquals: { 'ec2:Owner': ['099720109477', 'amazon'] } },
    });
    allow({
      sid: 'TagOnStart',
      actions: ['ec2:CreateTags'],
      resources: [arn('instance/*'), arn('volume/*')],
      conditions: { StringEquals: { 'ec2:CreateAction': 'RunInstances' } },
    });
    allow({
      sid: 'StopStuckMachine',
      actions: ['ec2:TerminateInstances'],
      resources: [arn('instance/*')],
      conditions: { StringEquals: { 'ec2:ResourceTag/Name': name } },
    });
    // The first spot request of an account creates this role.
    allow({
      sid: 'SpotRole',
      actions: ['iam:CreateServiceLinkedRole'],
      resources: [`arn:${this.partition}:iam::${this.account}:role/aws-service-role/spot.amazonaws.com/AWSServiceRoleForEC2Spot`],
      conditions: { StringEquals: { 'iam:AWSServiceName': 'spot.amazonaws.com' } },
    });

    new events.Rule(this, 'EveryMinute', {
      description: 'Looks for CI jobs waiting for a runner',
      schedule: events.Schedule.rate(Duration.minutes(1)),
      targets: [new targets.LambdaFunction(launcher)],
    });
    // The next minute looks again. With the timeout under a minute, two launches never overlap and pass the limit.
    launcher.configureAsyncInvoke({ retryAttempts: 0, maxEventAge: Duration.minutes(1) });
  }
}
