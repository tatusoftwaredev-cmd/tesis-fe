import React from "react";

const Tabs = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div className="flex border-b border-surface-border font-calibri">
      {tabs.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChange(tab)}
            className={`px-6 py-2.5 text-base font-bold border-b-2 -mb-px transition-colors cursor-pointer ${
              isActive
                ? "border-tab-active text-tab-active"
                : "border-transparent text-tab-inactive hover:text-tab-hover"
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
