// Keys of the items of the only table of this service. Choices and devices belong to the person, whatever the family;
// members and reminders belong to the family.
export interface Key {
  readonly PK: string;
  readonly SK: string;
}

export const userKey = (userId: string): string => `USER#${userId}`;
export const familyKey = (familyId: string): string => `FAMILY#${familyId}`;

export const CHOICES_SK = 'CHOICES';
export const DEVICE_PREFIX = 'DEVICE#';
export const MEMBER_PREFIX = 'MEMBER#';

/** Whether an operator blocked the account, or the whole family (RN-BKO-ACAO-003). */
export const ACCESS_SK = 'ACCESS';
export const userAccessKey = (userId: string): Key => ({ PK: userKey(userId), SK: ACCESS_SK });
export const familyAccessKey = (familyId: string): Key => ({ PK: familyKey(familyId), SK: ACCESS_SK });

export const choicesKey = (userId: string): Key => ({ PK: userKey(userId), SK: CHOICES_SK });
export const deviceKey = (userId: string, deviceId: string): Key => ({ PK: userKey(userId), SK: `${DEVICE_PREFIX}${deviceId}` });
/** Whose the device is now: signing in with another account takes it from the previous one. */
export const ownerKey = (deviceId: string): Key => ({ PK: `${DEVICE_PREFIX}${deviceId}`, SK: 'OWNER' });
export const memberKey = (familyId: string, memberId: string): Key => ({ PK: familyKey(familyId), SK: `${MEMBER_PREFIX}${memberId}` });
export const reminderKey = (familyId: string, reminderId: string): Key => ({ PK: familyKey(familyId), SK: `REMINDER#${reminderId}` });
/** One for each reminder, time and device: it is what keeps a notification from going out twice. */
export const sentKey = (familyId: string, reminderId: string, fireAt: string, deviceId: string): Key => ({
  PK: familyKey(familyId),
  SK: `SENT#${reminderId}#${fireAt}#${deviceId}`,
});
