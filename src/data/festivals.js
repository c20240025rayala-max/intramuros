import manilaCathedral from '../assets/manila-cathedral.jpg';
import sanAgustin from '../assets/san-agustin.jpg';
import intramuros from '../assets/intramuros.jpg';
import fortSantiago from '../assets/fort-santiago.jpg';

export const festivals = [
  {
    name: 'Feast of the Immaculate Conception',
    category: 'Established religious observance',
    schedule: 'Commonly celebrated on December 8; confirm Mass times and access with the Manila Cathedral or official organizers.',
    location: 'Manila Cathedral and surrounding plaza',
    description: 'A significant religious celebration associated with Manila Cathedral and the Catholic traditions preserved in Intramuros.',
    image: manilaCathedral,
    alt: 'Manila Cathedral during a religious observance',
  },
  {
    name: 'Semana Santa / Holy Week',
    category: 'Established religious observance',
    schedule: 'Observed during Holy Week, with dates varying each year; verify church schedules with official organizers.',
    location: 'Historic churches of Intramuros',
    description: 'A period of solemn Catholic traditions and observances in the historic churches, including services and processions when scheduled.',
    image: sanAgustin,
    alt: 'Historic interior and façade associated with Holy Week traditions',
  },
  {
    name: 'Intramuros Heritage Month Activities',
    category: 'Occasional heritage program',
    schedule: 'Heritage activities may be organized during the month of May; schedules and participating venues vary.',
    location: 'Intramuros museums, plazas, and heritage venues',
    description: 'Cultural and historical programs, exhibitions, walks, and heritage activities when scheduled by official organizers.',
    image: intramuros,
    alt: 'Historic Intramuros street and colonial architecture',
  },
  {
    name: 'Philippine Independence Day Heritage Activities',
    category: 'Occasional commemorative program',
    schedule: 'Commemorative activities may take place around June 12; verify dates and programs with official organizers.',
    location: 'Intramuros historical venues',
    description: 'Historical commemorations and educational activities connected with Philippine independence and national history.',
    image: fortSantiago,
    alt: 'Fort Santiago heritage grounds associated with Philippine history',
  },
];
