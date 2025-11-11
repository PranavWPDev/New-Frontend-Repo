import { useState } from "react";

import { useDispatch } from "react-redux";

import { fetchJobs } from "../features/jobs/jobsSlice";
 
export default function Hero(){

  const [q, setQ] = useState("");

  const [loc, setLoc] = useState("");

  const dispatch = useDispatch();
 
  const onSearch = (e) => {

    e.preventDefault();

    dispatch(fetchJobs({ q, page: 0, size: 12 }));

  };
 
  return (
<section className="hero-split container mx-auto mt-8 gap-6">
<div className="px-4 py-12">
<h1 className="text-4xl md:text-5xl font-bold mb-4">Find a job that suits your interest & skills.</h1>
<p className="text-gray-600 mb-6">Search top companies and thousands of jobs across industries.</p>
 
        <form onSubmit={onSearch} className="flex gap-3 items-center">
<input value={q} onChange={e => setQ(e.target.value)} placeholder="Job title, keyword, company" className="border p-3 rounded-lg flex-1" />
<input value={loc} onChange={e => setLoc(e.target.value)} placeholder="Your location" className="border p-3 rounded-lg w-48" />
<button className="btn-btn btn-primary btn-lg">Find Job</button>
</form>
 
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
<div className="stat"><div className="text-sm text-gray-500">Live Job</div><div className="text-xl font-semibold">1,75,324</div></div>
<div className="stat"><div className="text-sm text-gray-500">Companies</div><div className="text-xl font-semibold">97,354</div></div>
<div className="stat"><div className="text-sm text-gray-500">Candidates</div><div className="text-xl font-semibold">38,47,154</div></div>
<div className="stat"><div className="text-sm text-gray-500">New Jobs</div><div className="text-xl font-semibold">7,532</div></div>
</div>
</div>
 
      <div className="right-hero">
<div className="max-w-md text-left">
<img src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=1200&q=80" alt="illustration" className="rounded-xl mb-6 opacity-40" />
<h3 className="text-2xl font-bold mb-2">Over 1,75,324 candidates waiting for good employees.</h3>
<p className="text-gray-200">Post your jobs and find your perfect hire faster.</p>
</div>
</div>
</section>

  );

}

 