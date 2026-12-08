// Menu items per role: used by the sidebar and the home dashboard
export const MENUS = {
  villager: [
    { title: 'Apply for solar', text: 'Choose a product and submit your application', href: '/apply', icon: 'plus' },
    { title: 'My applications', text: 'See whether your application is approved', href: '/applications', icon: 'doc' },
    { title: 'Report a problem', text: 'Raise a complaint for an installed system', href: '/complaints', icon: 'alert' },
    { title: 'Capacity calculator', text: 'Find out what size system your home needs', href: '/calculator', icon: 'calc' },
  ],
  admin: [
    { title: 'Applications', text: 'Approve or reject villager requests', href: '/admin/applications', icon: 'doc' },
    { title: 'Installations', text: 'Assign technicians to approved applications', href: '/admin/installations', icon: 'wrench' },
    { title: 'Complaints', text: 'Assign technicians to repair requests', href: '/admin/complaints', icon: 'alert' },
    { title: 'Technicians', text: 'Create and view technician accounts', href: '/admin/technicians', icon: 'users' },
    { title: 'Stock', text: 'Add and update solar products and stock', href: '/admin/products', icon: 'box' },
    { title: 'Villages', text: 'Add villages and view coverage', href: '/admin/villages', icon: 'pin' },
    { title: 'Reports', text: 'Installed capacity, coverage and charts', href: '/admin/reports', icon: 'chart' },
  ],
  technician: [
    { title: 'My installations', text: 'Systems assigned to you', href: '/technician/installations', icon: 'wrench' },
    { title: 'Complaints', text: 'Repair requests assigned to you', href: '/technician/complaints', icon: 'alert' },
  ],
};
