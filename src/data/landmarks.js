import fortSantiago from '../assets/fort-santiago.jpg';
import sanAgustin from '../assets/san-agustin.jpg';
import manilaCathedral from '../assets/manila-cathedral.jpg';
import casaManila from '../assets/casa-manila.jpg';
import baluarteSanDiego from '../assets/baluarte-san-diego.jpg';
import plazaSanLuis from '../assets/plaza-san-luis.jpg';

export const landmarks = [
  {
    slug: 'fort-santiago',
    name: 'Fort Santiago',
    category: 'Fortification',
    description: 'A historic fortress and defensive structure associated with the imprisonment of José Rizal and an enduring symbol of Philippine history.',
    location: 'Intramuros, Manila',
    image: fortSantiago,
    alt: 'Historic gateway and grounds at Fort Santiago in Intramuros',
  },
  {
    slug: 'san-agustin-church',
    name: 'San Agustin Church',
    category: 'Church',
    description: 'A historic Spanish colonial church known for its architecture and its place within the UNESCO-listed Baroque Churches of the Philippines.',
    location: 'General Luna Street, Intramuros',
    image: sanAgustin,
    alt: 'Facade of San Agustin Church in Intramuros',
  },
  {
    slug: 'manila-cathedral',
    name: 'Manila Cathedral',
    category: 'Cathedral',
    description: 'An important Catholic cathedral and prominent religious and architectural landmark in the heart of Intramuros.',
    location: 'Plaza de Roma, Intramuros',
    image: manilaCathedral,
    alt: 'Manila Cathedral facade at Plaza de Roma',
  },
  {
    slug: 'casa-manila',
    name: 'Casa Manila',
    category: 'Museum',
    description: 'A museum recreating a Spanish colonial-era residence, with traditional interiors, furnishings, and glimpses of domestic life.',
    location: 'Plaza San Luis Complex, Intramuros',
    image: casaManila,
    alt: 'Spanish colonial facade of Casa Manila',
  },
  {
    slug: 'baluarte-de-san-diego',
    name: 'Baluarte de San Diego',
    category: 'Bastion',
    description: 'A historic fortification and bastion displaying preserved military architecture from the walled city era.',
    location: 'Intramuros, Manila',
    image: baluarteSanDiego,
    alt: 'Stone walls and bastion at Baluarte de San Diego',
  },
  {
    slug: 'plaza-san-luis',
    name: 'Plaza San Luis Complex',
    category: 'Heritage Complex',
    description: 'A heritage complex showcasing historical architecture and Filipino-Spanish cultural influences within Intramuros.',
    location: 'General Luna Street, Intramuros',
    image: plazaSanLuis,
    alt: 'Historic buildings in Plaza San Luis Complex',
  },
];
