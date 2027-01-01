const paths = {
  dashboard: 'M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6',
  members: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-1a7 7 0 0 1 14 0v1M16 3.5a4 4 0 0 1 0 7M18 14a6 6 0 0 1 4 6v1',
  card: 'M3 6h18v13H3zM3 10h18M7 15h4',
  checkin: 'M4 5h16v16H4zM8 3v4M16 3v4M8 14l3 3 5-6',
  classes: 'M4 5h16v16H4zM8 3v4M16 3v4M4 10h16',
  trainers: 'M6 8v8M3 10v4M18 8v8M21 10v4M6 12h12',
  billing: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  plans: 'M4 12V4h8l8 8-8 8zM8 8h.01',
  training: 'M5 4h14v17H5zM9 4V2h6v2M9 10h6M9 14h6',
  branches: 'M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  equipment: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3',
  expenses: 'M3 7h16v13H3zM3 7l12-4v4M15 13h4',
  reports: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  // roles: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4',
  roles:'M12 5.365V3m0 2.365a5.338 5.338 0 0 1 5.133 5.368v1.8c0 2.386 1.867 2.982 1.867 4.175 0 .593 0 1.292-.538 1.292H5.538C5 18 5 17.301 5 16.708c0-1.193 1.867-1.789 1.867-4.175v-1.8A5.338 5.338 0 0 1 12 5.365ZM8.733 18c.094.852.306 1.54.944 2.112a3.48 3.48 0 0 0 4.646 0c.638-.572 1.236-1.26 1.33-2.112h-6.92Z',
  account: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
  moon: 'M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
  bell: 'M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',
  back: 'M19 12H5M11 6l-6 6 6 6',
  leads: 'M3 4h18l-7 9v6l-4 2v-8z',
  staff: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16M12 12v2',
  inventory: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  audit: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7M15 3v4h4',
  menu: 'M4 7h16M4 12h16M4 17h16',
  news: 'M4 9v6h4l9 4V5L8 9zM8 9v6M20.5 10v4M9 15l1 5h3l-1-3.5',
  signout: 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4',
}
export type IconName = keyof typeof paths

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
