import React from 'react';

const EmployeesPage = ({ employees }) => {
  return (
    <div className="
      rounded-2xl green-shadow-lg overflow-hidden
      backdrop-blur-lg
      bg-white/80 dark:bg-gray-900/60
      border border-green-500/30
      transition-all duration-500
    ">

      {/* HEADER */}
      <div className="
        bg-gradient-to-r 
        from-green-100 to-teal-100
        dark:from-gray-800 dark:to-gray-900
        px-6 py-5 border-b border-gray-200 darkبيق-gray-700
        transition-all
      ">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">
          All Employees
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          View and manage all employees in the system
        </p>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">

          {/* TABLE HEADER */}
          <thead className="bg-gray-100 dark:bg-gray-800">
            <tr>
              {[
                "Employee ID",
                "Name",
                "Email",
                "Department",
                "Status",
                "Actions"
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-6 py-3 text-left text-xs font-semibold
                  text-gray-600 dark:text-gray-400
                  uppercase tracking-wider"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          {/* TABLE BODY */}
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">

            {employees.length > 0 ? (
              employees.map((employee) => (
                <tr
                  key={employee.id}
                  className="
                    hover:bg-gray-100 dark:hover:bg-gray-800
                    transition-all duration-300
                  "
                >
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {employee.id}
                  </td>

                  <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                    {employee.name}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {employee.email}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-200">
                    {employee.department}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 text-xs font-semibold rounded-full
                      ${
                        employee.status === 'Active'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                          : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                      }`}
                    >
                      {employee.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm font-medium">
                    <button
                      className="
                        text-red-600 hover:text-red-800
                        dark:text-red-400 dark:hover:text-red-300
                        transition-all duration-200
                      "
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="6"
                  className="text-center py-10 text-gray-500 dark:text-gray-400"
                >
                  No employees found
                </td>
              </tr>
            )}

          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeesPage;
