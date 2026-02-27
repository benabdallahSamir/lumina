import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import { db } from "../lib/db";
import { Lock } from "lucide-react";

export const SectionGate = ({ children, sectionKey, isUniversity = false }) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const checkPassword = async () => {
    const data = await db.read();
    const sectionPassword = data?.settings?.sectionPasswords?.[sectionKey];

    if (!sectionPassword) {
      setIsUnlocked(true);
      setIsLoading(false);
      return;
    }

    // If it's university and we are just "viewing", we don't need a gate here?
    // Actually, the user said "every time enter the sections... enter the password".
    // For University: "read mode without password & edit mode with password".
    // So for University, the gate should NOT block the first entry, but the components 
    // inside will handle the "Edit Mode" toggle.
    
    if (isUniversity) {
        setIsUnlocked(true);
        setIsLoading(false);
        return;
    }

    const { value: password } = await Swal.fire({
      title: `Enter ${sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1)} Password`,
      input: "password",
      inputLabel: "Password is required for this section",
      inputPlaceholder: "Enter your password",
      allowOutsideClick: false,
      allowEscapeKey: false,
      showCancelButton: true,
      cancelButtonText: "Go Back",
      inputAttributes: {
        autocapitalize: "off",
        autocorrect: "off"
      }
    });

    if (password === sectionPassword) {
      setIsUnlocked(true);
      setIsLoading(false);
    } else {
      if (password === undefined) {
        // User clicked cancel
        navigate("/");
      } else {
        await Swal.fire({
          icon: "error",
          title: "Incorrect Password",
          text: "You entered the wrong password."
        });
        checkPassword(); // Retry
      }
    }
  };

  useEffect(() => {
    checkPassword();
  }, [sectionKey]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400">
        <Lock size={48} className="mb-4 opacity-20" />
        <p>This section is protected...</p>
      </div>
    );
  }

  return isUnlocked ? children : null;
};
