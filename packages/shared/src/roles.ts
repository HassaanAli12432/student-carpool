export const userRoles = ["RIDER", "DRIVER", "ADMIN"] as const;
export type UserRole = (typeof userRoles)[number];

export const verificationStatuses = ["PENDING", "APPROVED", "REJECTED"] as const;
export type VerificationStatus = (typeof verificationStatuses)[number];

export const rideStatuses = ["ACTIVE", "PAUSED", "CANCELLED", "COMPLETED"] as const;
export type RideStatus = (typeof rideStatuses)[number];

export const rideRequestStatuses = ["PENDING", "ACCEPTED", "REJECTED", "CANCELLED", "EXPIRED"] as const;
export type RideRequestStatus = (typeof rideRequestStatuses)[number];
