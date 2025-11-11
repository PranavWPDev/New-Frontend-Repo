// src/utils/formatDate.js

// tiny safe date formatter used by Home.jsx to avoid DayJS dependency

// outputs "MMM D, YYYY" like "Feb 3, 2024" (English)

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

/**

 * formatDate - accepts Date / ISO string / timestamp

 * returns human readable "Mon D, YYYY" or empty string on invalid

 */

export function formatDate(value) {

  if (!value) return "";

  let d;

  if (value instanceof Date) d = value;

  else {

    // try parse numbers / strings

    const n = Number(value);

    if (!isNaN(n) && String(value).length > 9) {

      d = new Date(n);

    } else {

      d = new Date(String(value));

    }

  }

  if (isNaN(d.getTime())) return "";

  const mon = MONTHS[d.getMonth()] || "";

  const day = d.getDate();

  const year = d.getFullYear();

  return `${mon} ${day}, ${year}`;

}
 