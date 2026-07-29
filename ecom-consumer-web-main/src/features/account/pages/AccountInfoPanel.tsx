import { AccountProfileForm } from "../components/AccountProfileForm";
import React from "react";

const AccountInfoPanel: React.FC = () => {
  return (
    <div className="w-full max-w-full sm:max-w-2xl md:max-w-5xl mx-auto px-2 sm:px-0">
      <AccountProfileForm />
    </div>
  );
};
export { AccountInfoPanel };
