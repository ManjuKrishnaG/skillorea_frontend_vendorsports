import * as Yup from 'yup';

// email
export const emailValidationSchema = Yup.string()
  .email('Invalid email format')
  .matches(
    /^[a-z0-9._%+-]+@(gmail\.com|cogniitec\.com|yahoo\.com|outlook\.com|hotmail\.com|icloud\.com|protonmail\.com|zoho\.com|aol\.com|gov\.in|edu\.in|co\.uk|com\.au)$/,
    'Only selected email domains are allowed'
  )
  .required('E-mail is required');



// password
export const passwordValidationSchema = Yup.string()
  .min(8, 'Password must be at least 8 characters long')
  .test(
    'password-requirements',
    'Password must be at least 8 characters long, contain an uppercase letter, a lowercase letter, a number, and a special character',
    (value) =>
      /[A-Z]/.test(value) && // At least one uppercase letter
      /[a-z]/.test(value) && // At least one lowercase letter
      /\d/.test(value) && // At least one number
      /[!@#$%^&*(),.?":{}|<>]/.test(value) // At least one special character
  )
  .required('Password is required');



export const vendor_registration_validation_schema = Yup.object({
  vendor_name: Yup.string().required('Vendor name is required').max(50, 'Vendor name must be at most 50 characters'),
  email: emailValidationSchema,
  password: passwordValidationSchema,
  confirmPassword: Yup.string().oneOf([Yup.ref('password'), null], 'Passwords must match').required('Confirm password is required'),
  mobile_number: Yup.string()
    .matches(/^[6-9]\d{9}$/, 'Mobile number must start with 6-9 and be 10 digits long')
    .required('Mobile number is required'),
  academic_name: Yup.string().required('Academic name is required'),
  city_id: Yup.string().required('City name is required'),
  address: Yup.string().required('Address is required'),
  pincode: Yup.string().required('Pincode is required'),
  locality_name: Yup.string().required('locality name is required'),
})

export const vendor_login_validation_schema = Yup.object({
  email: emailValidationSchema,
  password: passwordValidationSchema,
})


export const vendor_category_validation_schema = Yup.object({
  branch_id : Yup.string().required('Branch is required'),
  category_id: Yup.string().required('Main Category is required'),
  subcategory_id: Yup.string().required('Sub Category is required'),
  description: Yup.string().required('Description is required'),
  amenities: Yup.string().required('Amenities are required'),
  no_of_participants : Yup.string().required('No. of particiapants are required'),
  academy_image: Yup.mixed()
    .required('Academy image is required')
    .test(
      'fileSize',
      'Image file is too large (max 5MB)',
      value => !value || (value && value.size <= 5 * 1024 * 1024)
    )
    .test(
      'fileType',
      'Unsupported file format. Please upload JPEG, PNG or GIF images',
      value => !value || (value && ['image/jpeg', 'image/png', 'image/gif'].includes(value.type))
    ),
  academy_sub_images: Yup.array().min(5, 'All images is required').max(5, 'Maximum 5 images allowed')
});


export const vendor_edit_category_validation_schema = Yup.object({
  // Corrected field names 
  description: Yup.string().required('Description is required'),
  // start_time: Yup.string().required('Start time is required'),
  // end_time: Yup.string().required('End time is required'),
  amenities: Yup.array()
    .min(1, 'At least one amenity is required')
    .required('Amenities are required'),
  academy_image: Yup.mixed()
  .required("Academy image is required")
  .test(
    "fileType",
    "Please upload JPEG, PNG or GIF images",
    (value) => {
      if (!value) return false; // nothing selected = fail

      // If it's a string (URL from DB), skip validation
      if (typeof value === "string") return true;

      // If it's a File, check MIME type
      return ["image/jpeg", "image/png", "image/gif"].includes(value.type);
    }
  )
  .test(
    "fileSize",
    "Image file is too large (max 5MB)",
    (value) => {
      if (!value) return false;
      if (typeof value === "string") return true; // skip for URLs
      return value.size <= 5 * 1024 * 1024;
    }
  ),



  academy_sub_images: Yup.array().test(
    'total-images',
    'You must have exactly 5 images (existing + new)',
    function (_, context) {
      const { academy_sub_images = [], new_images = [] } = context.parent;
      const keptImages = academy_sub_images?.filter(
        url => !context.parent.removed_images?.includes(url)
      );
      const total = (keptImages?.length || 0) + (new_images?.length || 0);
      return total === 5;
    }
  ),

});


export const vendor_login_with_otp_validation_schema = Yup.object({
   phoneNumber: Yup.string()
    .matches(/^[6-9]\d{9}$/, 'Mobile number must start with 6-9 and be 10 digits long')
    .required('Mobile number is required'),  
})

// OTP validation schema (6 digits)
export const otp_verification_Schema = Yup.object({
  otp: Yup.string()
    .length(6, 'OTP must be exactly 6 digits')
    .matches(/^[0-9]{6}$/, 'OTP must be a 6-digit number')
    .required('OTP is required'),
});

export const forgot_password_email_validation_Schema= Yup.object({
  email: emailValidationSchema,
})





export const validationSchema = Yup.object({
  date: Yup.string().required("Date is required"),

  academy_name: Yup.string()
    // .matches(/^[a-zA-Z0-9\s.,&()-]+$/, "Invalid characters in Academy Name")
    .required("Academy Name is required"),

  signingAuthority_Name: Yup.string()
    // .matches(/^[a-zA-Z\s.]+$/, "Only alphabets, spaces, and periods allowed")
    .required("Signing Authority Name is required"),

  designation: Yup.string()
    // .matches(/^[a-zA-Z\s.]+$/, "Only alphabets, spaces, and periods allowed")
    .required("Designation is required"),

  mobile_number: Yup.string()
    .matches(/^[0-9]{10}$/, "Mobile Number must be 10 digits")
    .required("Mobile Number is required"),

  email: Yup.string()
    .email("Invalid email format")
    .required("Email Address is required"),

  address: Yup.string().required("Address is required"),

  refered_by_name: Yup.string().optional(),
});





// Yup validation schema
export const branchValidationSchema = Yup.object({
  branch_name: Yup.string().required("Branch name is required"),
  mobile_number: Yup.string()
    .matches(/^[6-9]\d{9}$/, "Phone number must start with 6-9 and be 10 digits")
    .required("Phone number is required"),
  address: Yup.string().required("Address is required"),
  city: Yup.string().required("City is required"),
  locality: Yup.string().required("Locality is required"),
  state: Yup.string().required("State is required"),
  pincode: Yup.string().required("Pincode is required"),
  open_time: Yup.string().required("Start time is required"),
  close_time: Yup.string().required("End time is required"),
  available_days: Yup.array()
    .min(1, "Please select at least one available day")
    .required("Available days are required"),
});



export const editValidationSchema = Yup.object({
    branch_name: Yup.string().required("Branch name is required"),
    mobile_number: Yup.string()
      .matches(/^[6-9]\d{9}$/, "Phone must start with 6-9 and be 10 digits")
      .required("Phone number is required"),
    address: Yup.string().required("Address is required"),
    city: Yup.string().required("City is required"),
    locality: Yup.string().required("Locality is required"),
    pincode: Yup.string()
      .matches(/^\d{6}$/, "Pin code must be 6 digits")
      .required("Pin code is required"),
    open_time: Yup.string().required("Open time is required"),
    close_time: Yup.string().required("Close time is required"),
     available_days: Yup.array()
    .min(1, "Please select at least one available day")
    .required("Available days are required"),
  });

  const studentNameValidationSchema = Yup.string()
  .matches(/^[A-Za-z]+(?: [A-Za-z]+)*\s*$/, 'Student First Name must contain only letters and spaces between words.')
  .matches(/^[^@]*$/, 'Special characters like "@" are not allowed.')
  .required('Name is required');

export const login_customer_support_validation_schema = Yup.object({
  name: studentNameValidationSchema, 
  email: emailValidationSchema,
  mobile: Yup.string()
    .matches(/^[6-9]\d{9}$/, 'Student mobile number must start with 6-9 and be 10 digits long')
    .required('Mobile number is required'),
  message: Yup.string()
    .max(200, "Message must be at most 500 characters long")
    .required("Message is required"),
});
