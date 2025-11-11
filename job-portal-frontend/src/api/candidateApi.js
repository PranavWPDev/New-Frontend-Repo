// src/api/candidateApi.js

import api from "./axiosInstance";

/**

 * Normalize response coming from our axiosInstance which sometimes

 * returns { data, meta, raw } or plain axios response.

 */

function unwrap(res) {

  if (!res) return null;

  if (res.hasOwnProperty("data") && res.hasOwnProperty("raw")) {

    return res.data;

  }

  if (res.data && typeof res.data === "object") {

    if ("status" in res.data && "data" in res.data) return res.data.data;

    return res.data;

  }

  return res;

}

/**

 * GET /candidate/applied

 */

export async function getAppliedJobs() {

  const res = await api.get("/candidate/applied");

  return unwrap(res);

}
 