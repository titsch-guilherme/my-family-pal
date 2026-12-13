// `mfp-org-services` (management account): organization switches that CloudFormation has no resource for, made with
// SDK calls (ADR-0001 §2, §7): policy types, trusted access of the services that work for the whole organization,
// mfp-security as delegated administrator of GuardDuty and IAM Access Analyzer, centralized root access of the member
// accounts, and StackSets with service-managed permissions. Every call is idempotent ("already enabled" is ignored);
// deleting the stack turns nothing off.
import { Stack, type StackProps } from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import { AwsCustomResource, AwsCustomResourcePolicy, PhysicalResourceId, type AwsSdkCall } from 'aws-cdk-lib/custom-resources';
import type { Construct } from 'constructs';
import type { OrgConfig } from '../../envs/_org-schema.ts';

export const POLICY_TYPES = ['SERVICE_CONTROL_POLICY', 'RESOURCE_CONTROL_POLICY', 'TAG_POLICY'] as const;
export const TRUSTED_SERVICES = [
  'cloudtrail.amazonaws.com',
  'guardduty.amazonaws.com',
  'access-analyzer.amazonaws.com',
  'iam.amazonaws.com',
  'sso.amazonaws.com',
] as const;

export class OrgServicesStack extends Stack {
  constructor(scope: Construct, id: string, config: OrgConfig, props: StackProps) {
    super(scope, id, props);
    const security = config.accounts.security;

    const policy = AwsCustomResourcePolicy.fromStatements([
      new iam.PolicyStatement({
        actions: [
          'organizations:EnablePolicyType',
          'organizations:EnableAWSServiceAccess',
          'organizations:RegisterDelegatedAdministrator',
          'organizations:DescribeOrganization',
          'organizations:ListRoots',
          'organizations:ListAccounts',
          'organizations:ListDelegatedAdministrators',
          'organizations:ListAWSServiceAccessForOrganization',
          'guardduty:EnableOrganizationAdminAccount',
          'guardduty:ListOrganizationAdminAccounts',
          'iam:EnableOrganizationsRootCredentialsManagement',
          'iam:EnableOrganizationsRootSessions',
          'iam:CreateServiceLinkedRole',
          'iam:GetRole',
          'cloudformation:ActivateOrganizationsAccess',
        ],
        resources: ['*'],
      }),
    ]);

    let previous: AwsCustomResource | undefined;
    const call = (name: string, sdk: AwsSdkCall) => {
      const resource = new AwsCustomResource(this, name, {
        onCreate: sdk,
        onUpdate: sdk,
        policy,
        installLatestAwsSdk: false,
      });
      // One call at a time: Organizations refuses concurrent changes.
      if (previous) resource.node.addDependency(previous);
      previous = resource;
      return resource;
    };

    for (const type of POLICY_TYPES) {
      call(`EnablePolicyType-${type}`, {
        service: 'Organizations',
        action: 'enablePolicyType',
        parameters: { RootId: config.rootId, PolicyType: type },
        physicalResourceId: PhysicalResourceId.of(`policy-type-${type}`),
        ignoreErrorCodesMatching: 'PolicyTypeAlreadyEnabledException',
      });
    }
    for (const service of TRUSTED_SERVICES) {
      call(`TrustedAccess-${service.split('.')[0]}`, {
        service: 'Organizations',
        action: 'enableAWSServiceAccess',
        parameters: { ServicePrincipal: service },
        physicalResourceId: PhysicalResourceId.of(`trusted-access-${service}`),
      });
    }
    call('StackSetsOrganizationsAccess', {
      service: 'CloudFormation',
      action: 'activateOrganizationsAccess',
      parameters: {},
      physicalResourceId: PhysicalResourceId.of('stacksets-organizations-access'),
    });
    call('GuardDutyDelegatedAdmin', {
      service: 'GuardDuty',
      action: 'enableOrganizationAdminAccount',
      parameters: { AdminAccountId: security },
      physicalResourceId: PhysicalResourceId.of(`guardduty-admin-${security}`),
      // GuardDuty answers BadRequest when the account already is the delegated administrator.
      ignoreErrorCodesMatching: 'BadRequestException',
    });
    // An organization analyzer in the delegated administrator fails with ConflictException
    // ("Service Linked Role is not in the organizational management account") until this role exists here.
    new iam.CfnServiceLinkedRole(this, 'AccessAnalyzerServiceLinkedRole', { awsServiceName: 'access-analyzer.amazonaws.com' });
    call('AccessAnalyzerDelegatedAdmin', {
      service: 'Organizations',
      action: 'registerDelegatedAdministrator',
      parameters: { AccountId: security, ServicePrincipal: 'access-analyzer.amazonaws.com' },
      physicalResourceId: PhysicalResourceId.of(`access-analyzer-admin-${security}`),
      ignoreErrorCodesMatching: 'AccountAlreadyRegisteredException',
    });
    call('RootCredentialsManagement', {
      service: 'IAM',
      action: 'enableOrganizationsRootCredentialsManagement',
      parameters: {},
      physicalResourceId: PhysicalResourceId.of('root-credentials-management'),
    });
    call('RootSessions', {
      service: 'IAM',
      action: 'enableOrganizationsRootSessions',
      parameters: {},
      physicalResourceId: PhysicalResourceId.of('root-sessions'),
    });
  }
}
