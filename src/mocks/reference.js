export const departments = [
  { id: 'D1', name: 'Water Supply (Sample)' },
  { id: 'D2', name: 'Roads and Works (Sample)' },
  { id: 'D3', name: 'Sanitation (Sample)' },
  { id: 'D4', name: 'Electricity (Sample)' },
  { id: 'D5', name: 'Public Health (Sample)' },
  { id: 'D6', name: 'Social Welfare (Sample)' }
]

export const categories = [
  {
    name: 'Water Supply', department: departments[0].name, slaHours: 96, weight: 20,
    issues: [
      ['No water supply', 'No water supply for three days', 'Residents have had no piped water for three days and are buying water from private tankers.', 'हमारे इलाके में तीन दिन से पानी नहीं आ रहा है।'],
      ['Pipeline leakage', 'Main pipeline leaking near market', 'A main pipeline has been leaking since morning and the road is flooding near the market.'],
      ['Water quality', 'Discoloured water from household taps', 'Tap water is brown with a strong smell and children in the lane have fallen ill.']
    ]
  },
  {
    name: 'Roads', department: departments[1].name, slaHours: 240, weight: 17,
    issues: [
      ['Potholes', 'Deep potholes on school approach road', 'Several deep potholes have formed on the road used by school children and two-wheelers have skidded.'],
      ['Damaged footpath', 'Broken footpath slabs near bus stop', 'Footpath slabs are broken and open drains are exposed next to the bus stop.']
    ]
  },
  {
    name: 'Sanitation', department: departments[2].name, slaHours: 72, weight: 22,
    issues: [
      ['Garbage collection', 'Garbage not collected for a week', 'The collection vehicle has not visited for a week and waste is piling up at the corner.', 'एक हफ्ते से कूड़ा नहीं उठाया गया है।'],
      ['Blocked drain', 'Overflowing drain in residential lane', 'The drain is blocked and sewage is overflowing in front of houses.']
    ]
  },
  {
    name: 'Electricity', department: departments[3].name, slaHours: 48, weight: 15,
    issues: [
      ['Street lighting', 'Streetlights not working on main stretch', 'Streetlights have been off for several nights and the stretch is unsafe after dark.'],
      ['Exposed wiring', 'Exposed live wire beside footpath', 'A live wire is hanging beside the footpath close to a shop entrance.']
    ]
  },
  {
    name: 'Public Health', department: departments[4].name, slaHours: 120, weight: 11,
    issues: [
      ['Mosquito breeding', 'Stagnant water breeding mosquitoes', 'Stagnant water in a vacant plot has led to heavy mosquito breeding.'],
      ['Health centre service', 'Medicines unavailable at health centre', 'Patients are being asked to buy basic medicines outside the health centre.']
    ]
  },
  {
    name: 'Pensions and Welfare', department: departments[5].name, slaHours: 360, weight: 9,
    issues: [
      ['Pension delay', 'Old age pension not credited', 'The monthly pension has not been credited for two months despite completed verification.'],
      ['Ration card', 'Ration card correction pending', 'A name correction on the ration card has been pending for several weeks.']
    ]
  },
  {
    name: 'Safety and Conduct', department: departments[5].name, slaHours: 48, weight: 6, sensitive: true,
    issues: [
      ['Harassment', 'Harassment reported at a public office', 'The complainant reports repeated harassment while visiting a public office and fears retaliation.'],
      ['Corruption allegation', 'Payment demanded for processing a file', 'The complainant alleges that an unofficial payment was demanded to process an application.']
    ]
  }
]

const officer = (id, name, departmentIndex, designation, canViewProtected = false) => ({
  id,
  canViewProtected,
  name,
  department: departments[departmentIndex].name,
  designation,
  email: `${name.toLowerCase().replace(/ /g, '.')}@loksetu.com`
})

export const officers = [
  officer('OFF-101', 'Test Officer', 5, 'Nodal Grievance Officer', true),
  officer('OFF-102', 'Ravi Kumar', 0, 'Assistant Engineer'),
  officer('OFF-103', 'Meena Iyer', 0, 'Junior Engineer'),
  officer('OFF-104', 'Imran Khan', 1, 'Assistant Engineer'),
  officer('OFF-105', 'Sunita Das', 1, 'Junior Engineer'),
  officer('OFF-106', 'Arjun Patel', 2, 'Sanitation Inspector'),
  officer('OFF-107', 'Farah Ali', 2, 'Sanitation Supervisor'),
  officer('OFF-108', 'Vikram Singh', 3, 'Assistant Engineer'),
  officer('OFF-109', 'Lakshmi Nair', 3, 'Junior Engineer'),
  officer('OFF-110', 'Joseph Mathew', 4, 'Health Officer', true),
  officer('OFF-111', 'Priya Verma', 4, 'Medical Inspector'),
  officer('OFF-112', 'Deepak Joshi', 5, 'Welfare Officer', true)
]

export const supervisors = [
  { id: 'SUP-01', name: 'Kavita Rao (Supervisor)' },
  { id: 'SUP-02', name: 'Harish Menon (Supervisor)' },
  { id: 'SUP-03', name: 'Nandini Bose (Supervisor)' }
]

export const demoAccounts = [
  { username: 'loksetuadmin@loksetu.com', password: 'Loksetu@67', officerId: 'OFF-101' }
]

export const localities = ['Gandhi Nagar', 'Lake View Colony', 'Station Road', 'Old Market', 'Nehru Park', 'Temple Street', 'Industrial Area', 'Civil Lines']

export const citizenNames = ['Rahul Mehta', 'Sana Sheikh', 'Kiran Reddy', 'Pooja Gupta', 'Manoj Yadav', 'Anita George', 'Suresh Pillai', 'Neha Kapoor', 'Abdul Rahim', 'Geeta Devi', 'Thomas Cherian', 'Ritu Saxena']

export const agents = [
  { key: 'intake', name: 'Intake Agent', model: 'demo-extractor-v1', description: 'Extracts complaint details, category, location and urgency from a citizen submission.', baseMs: 900 },
  { key: 'rag', name: 'RAG / Historical Case Memory Agent', model: 'demo-retriever-v1', description: 'Retrieves similar historical cases to give officers context.', baseMs: 1600 },
  { key: 'policy', name: 'Policy & Safety Agent', model: 'demo-policy-v1', description: 'Checks category rules, department mapping, sensitivity, identity protection and SLA settings.', baseMs: 1200 },
  { key: 'duplicate', name: 'Duplicate Detection & Grouping Agent', model: 'demo-embedder-v1', description: 'Compares semantic similarity, location and time window before suggesting a group.', baseMs: 1900 },
  { key: 'predictive', name: 'Predictive Intelligence Agent', model: 'demo-forecaster-v1', description: 'Estimates the risk that a grievance will miss its SLA deadline.', baseMs: 700 },
  { key: 'action', name: 'Action & Execution Agent', model: 'demo-executor-v1', description: 'Performs authorised assignment actions only when policy permits. It cannot reject or close grievances.', baseMs: 500 }
]