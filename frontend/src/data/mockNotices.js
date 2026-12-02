// Clearly identifiable sample notices for frontend development.
// Extended with DocumentResponse-aligned fields from backend/app/schemas/document.py.
// Backend API integration will replace this dataset in future weeks.

export const DEPARTMENTS = ['All', 'CSE', 'EEE', 'CEE', 'MPE', 'BTM']

export const MOCK_NOTICES = [
  {
    id: 'sample-1',
    title: '[Sample] Winter 2026 Course Registration & Add/Drop Schedule',
    category: 'Academic',
    sub_category: 'Add/Drop',
    department: 'CSE',
    publishedDate: '2026-11-20',
    published_date: '2026-11-20T09:30:00Z',
    deadline: '2026-12-05',
    status: 'APPROVED',
    source_type: 'MANUAL_UPLOAD',
    file_url: '/samples/sample-notice.pdf',
    file_type: 'application/pdf',
    thumbnail_url: null,
    confidence_score: 0.96,
    created_at: '2026-11-20T09:35:00Z',
    updated_at: '2026-11-20T09:40:00Z',
    description:
      'Sample notice: Undergraduate CSE students must complete their Winter 2026 course registration and add/drop requests before the portal closes.',
    extracted_text:
      'ISLAMIC UNIVERSITY OF TECHNOLOGY (IUT)\nOffice of the Registrar\nSample Notice: Undergraduate CSE students must complete their Winter 2026 course registration and add/drop requests before December 5, 2026 at 5:00 PM.',
    notice_metadata: {
      targetAudience: {
        programs: ['B.Sc.'],
        batches: ['2022', '2023', '2024', '2025'],
        halls: ['All'],
      },
      sender: {
        office: 'Office of the Registrar',
        signatory: 'Sample Registrar Signatory',
        rawSignatureDetected: true,
      },
      deadlines: [
        {
          title: 'Course Add/Drop Portal Closes',
          dueDate: '2026-12-05T17:00:00Z',
          actionRequired: 'Confirm course registration on the academic portal',
        },
        {
          title: 'Advisor Approval Window',
          dueDate: '2026-12-07T16:00:00Z',
          actionRequired: 'Obtain departmental advisor sign-off',
        },
      ],
    },
  },
  {
    id: 'sample-2',
    title: '[Sample] High-Voltage Lab Safety Orientation for 3rd Year',
    category: 'Academic',
    sub_category: 'Lab Orientation',
    department: 'EEE',
    publishedDate: '2026-11-19',
    published_date: '2026-11-19T11:00:00Z',
    deadline: '2026-12-02',
    status: 'APPROVED',
    source_type: 'MANUAL_UPLOAD',
    file_url: '/samples/sample-notice.png',
    file_type: 'image/png',
    thumbnail_url: null,
    confidence_score: 0.91,
    created_at: '2026-11-19T11:10:00Z',
    updated_at: '2026-11-19T11:10:00Z',
    description:
      'Sample notice: Mandatory lab safety briefing for EEE students enrolled in power systems laboratory courses.',
    extracted_text:
      'Department of Electrical and Electronic Engineering\nSample Notice: Mandatory High-Voltage Lab Safety Orientation for 3rd Year EEE students.',
    notice_metadata: {
      targetAudience: {
        programs: ['B.Sc.'],
        batches: ['2023'],
        halls: ['All'],
      },
      sender: {
        office: 'Department of EEE',
        signatory: 'Lab Coordinator (Sample)',
        rawSignatureDetected: false,
      },
      deadlines: [
        {
          title: 'Safety Orientation Attendance',
          dueDate: '2026-12-02T14:30:00Z',
          actionRequired: 'Report to High-Voltage Lab Room 204',
        },
      ],
    },
  },
  {
    id: 'sample-3',
    title: '[Sample] Semester Tuition & Residential Hall Dues Circular',
    category: 'Administrative & Financial',
    sub_category: 'Tuition & Fee Circulars',
    department: 'All',
    publishedDate: '2026-11-18',
    published_date: '2026-11-18T10:00:00Z',
    deadline: '2026-11-30',
    status: 'APPROVED',
    source_type: 'WEB_SCRAPER',
    file_url: '/samples/sample-notice.pdf',
    file_type: 'application/pdf',
    thumbnail_url: null,
    confidence_score: 0.89,
    created_at: '2026-11-18T10:15:00Z',
    updated_at: '2026-11-18T10:20:00Z',
    description:
      'Sample notice: All students are reminded to clear semester tuition and hall dues without late fine by the stated deadline.',
    extracted_text:
      'Comptroller Office — IUT\nSample Circular: Payment of Semester Tuition and Residential Hall Dues without late fine.',
    notice_metadata: {
      targetAudience: {
        programs: ['B.Sc.', 'H.D.'],
        batches: ['2022', '2023', '2024', '2025'],
        halls: ['North Hall', 'South Hall', 'Female Hall'],
      },
      sender: {
        office: 'Comptroller Office',
        signatory: null,
        rawSignatureDetected: true,
      },
      deadlines: [
        {
          title: 'Fee Payment Without Fine',
          dueDate: '2026-11-30T23:59:59Z',
          actionRequired: 'Pay dues at Comptroller office or online banking portal',
        },
      ],
    },
  },
  {
    id: 'sample-4',
    title: '[Sample] Structural Materials Testing Lab Equipment Maintenance',
    category: 'Residential & Campus Life',
    sub_category: 'Maintenance',
    department: 'CEE',
    publishedDate: '2026-11-17',
    published_date: '2026-11-17T08:45:00Z',
    deadline: null,
    status: 'PENDING_REVIEW',
    source_type: 'WEB_SCRAPER',
    file_url: '/samples/sample-notice.png',
    file_type: 'image/png',
    thumbnail_url: null,
    confidence_score: 0.74,
    created_at: '2026-11-17T08:50:00Z',
    updated_at: '2026-11-17T08:50:00Z',
    description:
      'Sample notice: The Civil Engineering materials testing lab will undergo routine calibration this week. No submission deadline applies.',
    extracted_text:
      'Department of Civil and Environmental Engineering\nSample Notice: Materials testing laboratory equipment calibration schedule.',
    notice_metadata: {
      targetAudience: {
        programs: ['B.Sc.'],
        batches: [],
        halls: [],
      },
      sender: {
        office: 'Department of CEE',
        signatory: null,
        rawSignatureDetected: false,
      },
      deadlines: [],
    },
  },
  {
    id: 'sample-5',
    title: '[Sample] CAD & Manufacturing Workshop Machine Allocation',
    category: 'Academic',
    sub_category: 'Class Routines',
    department: 'MPE',
    publishedDate: '2026-11-15',
    published_date: '2026-11-15T13:00:00Z',
    deadline: null,
    status: 'APPROVED',
    source_type: 'MANUAL_UPLOAD',
    file_url: '/samples/sample-notice.pdf',
    file_type: 'application/pdf',
    thumbnail_url: null,
    confidence_score: 0.94,
    created_at: '2026-11-15T13:05:00Z',
    updated_at: '2026-11-15T13:05:00Z',
    description:
      'Sample notice: Updated machine shop group allocations for Mechanical and Production Engineering students.',
    extracted_text:
      'Department of Mechanical and Production Engineering\nSample Notice: CAD & Manufacturing Workshop group allocations.',
    notice_metadata: {
      targetAudience: {
        programs: ['B.Sc.', 'H.D.'],
        batches: ['2024'],
        halls: [],
      },
      sender: {
        office: 'Department of MPE',
        signatory: 'Workshop Supervisor (Sample)',
        rawSignatureDetected: true,
      },
      deadlines: [],
    },
  },
  {
    id: 'sample-6',
    title: '[Sample] Industry Case Study Seminar on Supply Chain Analytics',
    category: 'Opportunities & Events',
    sub_category: 'Seminars',
    department: 'BTM',
    publishedDate: '2026-11-14',
    published_date: '2026-11-14T15:20:00Z',
    deadline: '2026-11-29',
    status: 'APPROVED',
    source_type: 'MANUAL_UPLOAD',
    file_url: '/samples/sample-notice.png',
    file_type: 'image/png',
    thumbnail_url: null,
    confidence_score: 0.87,
    created_at: '2026-11-14T15:25:00Z',
    updated_at: '2026-11-14T15:25:00Z',
    description:
      'Sample notice: Business and Technology Management students can register for the upcoming guest seminar at the auditorium.',
    extracted_text:
      'Department of Business and Technology Management\nSample Notice: Guest seminar on Supply Chain Analytics at IUT Auditorium.',
    notice_metadata: {
      targetAudience: {
        programs: ['B.B.A.'],
        batches: ['2022', '2023', '2024'],
        halls: ['All'],
      },
      sender: {
        office: 'Department of BTM',
        signatory: null,
        rawSignatureDetected: false,
      },
      deadlines: [
        {
          title: 'Seminar Seat Registration',
          dueDate: '2026-11-29T18:00:00Z',
          actionRequired: 'Register via department notice link',
        },
      ],
    },
  },
  {
    id: 'sample-7',
    title: '[Sample] Central Library Extended Study Hours During Finals',
    category: 'Residential & Campus Life',
    sub_category: null,
    department: 'All',
    publishedDate: '2026-11-12',
    published_date: '2026-11-12T09:00:00Z',
    deadline: null,
    status: 'REJECTED',
    source_type: 'WEB_SCRAPER',
    file_url: null,
    file_type: null,
    thumbnail_url: null,
    confidence_score: 0.52,
    created_at: '2026-11-12T09:05:00Z',
    updated_at: '2026-11-12T09:10:00Z',
    description: '',
    extracted_text: '',
    notice_metadata: {},
  },
  {
    id: 'sample-8',
    title: '[Sample] CSE Final Year Design Project Proposal Submission',
    category: 'Academic',
    sub_category: 'Exam Schedules',
    department: 'CSE',
    publishedDate: '2026-11-10',
    published_date: '2026-11-10T10:30:00Z',
    deadline: '2026-12-10',
    status: 'APPROVED',
    source_type: 'MANUAL_UPLOAD',
    file_url: '/samples/sample-notice.pdf',
    file_type: 'application/pdf',
    thumbnail_url: null,
    confidence_score: 0.95,
    created_at: '2026-11-10T10:35:00Z',
    updated_at: '2026-11-10T10:35:00Z',
    description:
      'Sample notice: Final year CSE project teams should submit their supervisor-approved proposal abstract.',
    extracted_text:
      'Department of Computer Science and Engineering\nSample Notice: Final Year Design Project Proposal Abstract Submission.',
    notice_metadata: {
      targetAudience: {
        programs: ['B.Sc.'],
        batches: ['2022'],
        halls: ['All'],
      },
      sender: {
        office: 'Department of CSE',
        signatory: 'FYDP Committee Chair (Sample)',
        rawSignatureDetected: true,
      },
      deadlines: [
        {
          title: 'Proposal Abstract Submission',
          dueDate: '2026-12-10T17:00:00Z',
          actionRequired: 'Submit PDF abstract signed by supervisor',
        },
      ],
    },
  },
]
