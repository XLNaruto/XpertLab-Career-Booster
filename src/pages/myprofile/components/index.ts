/**
 * Barrel file: re-exports the My Profile tab components and shared types (used by MyProfile.tsx).
 * Note: src/pages/auth/register/ has a separate set of similarly named components for registration.
 */
export { default as PersonalDetails } from "./PersonalDetails";
export type { PersonalDetailsHandle } from "./PersonalDetails";
export { default as LocationDetails } from "./LocationDetails";
export type { LocationDetailsHandle } from "./LocationDetails";
export { default as GuardianDetails } from "./GuardianDetails";
export { default as EducationDetails } from "./EducationDetails";
export { default as CourseDetails } from "./CourseDetails";
export { default as Documents } from "./Documents";
export { default as FeeHistory } from "./FeeHistory";
export type { ProfileFormData } from "./types";
