export const NAV = [
  { label: 'About',      id: 'about'      },
  { label: 'Experience', id: 'experience' },
  { label: 'Projects',   id: 'projects'   },
  { label: 'Skills',     id: 'skills'     },
  { label: 'Education',  id: 'education'  },
  { label: 'Contact',    id: 'contact'    },
];

export const RESUME_URL = '/SantoshSeelaboina_Resume.pdf';
export const EMAIL = 'seelaboinasantosh@gmail.com';

export const SOCIALS = [
  { label: 'GitHub',    href: 'https://github.com/ssantoshhhhh' },
  { label: 'LinkedIn',  href: 'https://www.linkedin.com/in/santosh-seelaboina-56b5492b8/' },
  { label: 'Instagram', href: 'https://instagram.com/ssantoshhhhh' },
];

export function scrollToId(id) {
  if (id === 'home') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 80; // clear the floating nav
  window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
}
