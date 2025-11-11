import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./features/auth/Login";
import Register from "./features/auth/Register";
export default function TailwindTest() {
  return (
    <div className="bg-red-500 text-white p-4 text-center">
      Tailwind is working!
    </div>
  );
}