export interface DeviceRegistered {
  readonly deviceId: string;
  readonly platform: 'android' | 'ios';
}

export interface DomainEvent {
  readonly type: 'DeviceRegistered';
  readonly major: 1;
  readonly eventId: string;
  readonly occurredAt: string;
  readonly familyId: string;
  readonly aggregateId: string;
  readonly subject: string;
  readonly data: DeviceRegistered;
}
