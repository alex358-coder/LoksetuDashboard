export const serializeGrievance = (record, user) => {
  const copy = structuredClone(record)
  if (!copy.identityProtected) return copy
  copy.citizen = { name: 'Protected identity', phone: 'Hidden', channel: copy.citizen.channel }
  if (!user.canViewProtected) {
    copy.description = 'Restricted. Only authorised officers can read this complaint.'
    copy.originalText = null
    copy.summary = 'Restricted'
    copy.remarks = []
    copy.timeline = copy.timeline.map((item) => ({ ...item, note: 'Restricted' }))
    if (copy.review) copy.review.history = copy.review.history.map((item) => ({ ...item, note: 'Restricted' }))
    copy.location = { address: 'Restricted', locality: 'Restricted', ward: 'Restricted', pincode: 'Restricted' }
  }
  return copy
}
