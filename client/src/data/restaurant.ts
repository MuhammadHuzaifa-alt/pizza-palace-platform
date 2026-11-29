import entranceVideo from "../assets/experience/entrance/entrance.mp4";
import entrancePoster from "../assets/experience/entrance/pizza-palace-entrance-master.jpg";

import exteriorVideo from "../assets/experience/exterior/exterior.mp4";
import exteriorPoster from "../assets/experience/exterior/pizza-palace-exterior-master.jpg";

import interiorVideo from "../assets/experience/interior/interior.mp4";
import interiorPoster from "../assets/experience/interior/pizza-palace-interior-master.jpg";

export const restaurant = {
  name: "Pizza Palace",

  tagline:
    "Great pizza. Great moments.",

  description:
    "Pizza Palace brings together freshly prepared food, warm hospitality and a memorable dining experience for friends and families.",

  shortDescription:
    "Fresh food. Warm atmosphere. Great company.",

  phone: "+92 300 1234567",

  email:
    "hello@pizzapalace.com",

  address:
    "Main Boulevard, Islamabad, Pakistan",

  city: "Islamabad",

  openingHours: {
    monday: "11:00 AM - 11:00 PM",
    tuesday: "11:00 AM - 11:00 PM",
    wednesday: "11:00 AM - 11:00 PM",
    thursday: "11:00 AM - 11:00 PM",
    friday: "11:00 AM - 12:00 AM",
    saturday: "11:00 AM - 12:00 AM",
    sunday: "11:00 AM - 11:00 PM",
  },

  experience: {
    exterior:
      exteriorVideo,

    exteriorPoster:
      exteriorPoster,

    entrance:
      entranceVideo,

    entrancePoster:
      entrancePoster,

    interior:
      interiorVideo,

    interiorPoster:
      interiorPoster,
  },

  social: {
    facebook: "#",
    instagram: "#",
    tiktok: "#",
  },
};