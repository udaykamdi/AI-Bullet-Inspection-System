import React, { useState, useEffect } from "react";

function Profile({ user, allEmployees, allInspectionRecords }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState({
    name: "",
    email: "",
    employeeId: "",
    contactNo: "",
    profileImage: ""
  });

  const currentUser =
    allEmployees.find((emp) => emp.email === user?.email) || {};

  const registrationDate =
    user?.createdAt ||
    currentUser?.createdAt ||
    localStorage.getItem(`user_${user?.email}_registrationDate`) ||
    new Date().toISOString();

  const totalTasks = allInspectionRecords.filter(
    (record) => record.employeeId === user?.employeeId
  ).length;

  useEffect(() => {
    if (user) {
      const savedProfile = localStorage.getItem(
        `user_profile_${user.email}`
      );

      if (savedProfile) {
        try {
          const profileData = JSON.parse(savedProfile);
          setEditedProfile({
            name: profileData.name || user.name || "",
            email: profileData.email || user.email || "",
            employeeId: profileData.employeeId || user.employeeId || "",
            contactNo:
              profileData.contactNo || currentUser.contactNo || "",
            profileImage:
              profileData.profileImage || currentUser.profileImage || ""
          });
          return;
        } catch (error) {
          console.error("Error loading profile data:", error);
        }
      }

      setEditedProfile({
        name: user.name || "",
        email: user.email || "",
        employeeId: user.employeeId || "",
        contactNo: user.contactNo || currentUser.contactNo || "",
        profileImage: user.profileImage || currentUser.profileImage || ""
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedProfile((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setEditedProfile((prev) => ({
          ...prev,
          profileImage: event.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    const updatedUser = { ...user, ...editedProfile };

    localStorage.setItem(
      `user_profile_${user.email}`,
      JSON.stringify({
        ...editedProfile,
        updatedAt: new Date().toISOString()
      })
    );

    localStorage.setItem("user", JSON.stringify(updatedUser));

    const updatedEmployees = allEmployees.map((emp) =>
      emp.email === user.email ? { ...emp, ...editedProfile } : emp
    );

    localStorage.setItem("allEmployees", JSON.stringify(updatedEmployees));

    setIsEditing(false);
  };

  return (
    <div className="p-8 transition-all duration-500">

      {/* Glass Card */}
      <div className="backdrop-blur-xl bg-white/60 dark:bg-[#0f172a]/80 border border-gray-200 dark:border-gray-800 shadow-2xl green-shadow rounded-2xl p-8">

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold tracking-wide text-gray-800 dark:text-gray-200">
            Operator Profile
          </h2>

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-semibold shadow-lg hover:scale-105 transition-all duration-300"
            >
              Edit Profile
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-10">

          {/* PROFILE IMAGE */}
          <div className="flex flex-col items-center">
            <div className="relative w-44 h-44 rounded-full overflow-hidden border-4 border-cyan-500 shadow-xl hover:scale-105 transition-all duration-500" style={{boxShadow: "0 0 20px rgba(59, 130, 246, 0.5), 0 0 40px rgba(59, 130, 246, 0.3)"}}>
              {editedProfile.profileImage ? (
                <img
                  src={editedProfile.profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center text-gray-500">
                  No Image
                </div>
              )}
            </div>

            {isEditing && (
              <input
                type="file"
                accept="image/*"
                onChange={handleProfileImageChange}
                className="mt-4 text-sm text-gray-500 dark:text-gray-400"
              />
            )}
          </div>

          {/* PROFILE DETAILS */}
          <div className="space-y-6">

            {["name", "employeeId", "email", "contactNo"].map((field) => (
              <div key={field}>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 capitalize mb-1">
                  {field === "contactNo"
                    ? "Contact Number"
                    : field === "employeeId"
                    ? "Employee ID"
                    : field}
                </label>

                {isEditing ? (
                  <input
                    type="text"
                    name={field}
                    value={editedProfile[field] || ""}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-all duration-300"
                  />
                ) : (
                  <p className="text-gray-900 dark:text-gray-200 font-semibold">
                    {editedProfile[field] || "Not Provided"}
                  </p>
                )}
              </div>
            ))}

            {/* Registration Date */}
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                Registration Date
              </label>
              <p className="text-gray-900 dark:text-gray-200 font-semibold">
                {new Date(registrationDate).toLocaleDateString()}
              </p>
            </div>

            {/* Total Tasks */}
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                Total Inspections Performed
              </label>
              <p className="text-cyan-600 dark:text-cyan-400 text-lg font-bold">
                {totalTasks}
              </p>
            </div>

          </div>
        </div>

        {/* ACTION BUTTONS */}
        {isEditing && (
          <div className="mt-8 flex justify-end space-x-4">
            <button
              onClick={() => setIsEditing(false)}
              className="px-5 py-2 rounded-lg border border-gray-400 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
            >
              Cancel
            </button>

            <button
              onClick={handleSaveProfile}
              className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold shadow-lg hover:scale-105 transition-all duration-300"
            >
              Save Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
