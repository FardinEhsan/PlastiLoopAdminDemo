// The temporary in-memory database starts EMPTY on purpose: Update 3 contains no fake records.
// Everything resets when the page is refreshed. In the final update this data comes from MySQL.
//
// If you want to try the interface with your own records, add them below using these shapes
// (ids are numbers; status is 'pending' | 'approved' | 'rejected'; dates are ISO strings):
//
//   users:          { id, full_name, email, phone, created_at }
//   pickupRequests: { id, user_id, material_type, estimated_kg, pickup_address, notes,
//                     status, created_at, reviewed_at, reviewed_by_name }
//   material_type:  'PET bottles' | 'Hard plastic' | 'Mixed plastic'
//   (reviewed_at and reviewed_by_name are null until a request is approved or rejected)

export const users = [];
export const pickupRequests = [];
