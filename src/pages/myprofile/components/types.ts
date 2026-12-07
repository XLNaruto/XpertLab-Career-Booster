/** Shared TypeScript types for the My Profile form (MyProfile.tsx and its tab components). */

// One guardian row in the Guardian Details tab.
export interface Guardian {
  traineeguardiandetailId: string;
  guardianType: string;
  relation: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  mobileNumber2: string;
}

// One education row in the Education Details tab (years stored as "YYYY-MM", isCompleted "0"/"1").
export interface Education {
  traineeeducationdetailId: string;
  educationType: string;
  education: string;
  boardId: string;
  instituteId: string;
  passingYear: string;
  academicYear: string;
  percentage: string;
  isCompleted: string;
  document: string;
  url: string;
}

// All fields of the single shared profile form, grouped by tab.
export interface ProfileFormData {
  // Personal Details
  traineeId: string;
  prefix: string;
  profilePhoto: File | null;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: string;
  birthDate: Date | null;
  email: string;
  mobile1: string;
  mobile2: string;
  userName: string;
  password: string;
  confirmPassword: string;

  // Location Details
  // Current address
  stateId: string;
  cityId: string;
  address: string;
  // Permanent address
  permanentStateId: string;
  permanentCityId: string;
  permanentAddress: string;

  // Guardian Details
  guardians: Guardian[];

  // Education Details
  educations: Education[];

  // Course Details
  traineecourseId: string;
  course: string;
  enrollmentType: string;
  traineeArea: string;
  batchDay: string;
  batchTime: string;
  joiningDate: Date | null;
  hasLaptop: number | null;
  computerId: string;

  // Documents
  aadharNumber: string;
  documents: TraineeDocument[];
}


// One document card in the Documents tab (master doc type + uploaded file, if any).
export interface TraineeDocument {
  traineedocumentId: string;
  name: string;
  isCompulsory: number | boolean;
  document: string;
  url: string;
}
