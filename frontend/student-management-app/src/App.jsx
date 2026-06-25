import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [students, setStudents] = useState([]);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const limit = 5;

  const [errorMessage, setErrorMessage] = useState('');
  const [editingStudentId, setEditingStudentId] = useState(null);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [subjectName, setSubjectName] = useState('');
  const [score, setScore] = useState('');
  const [examDate, setExamDate] = useState('');

  const fetchStudents = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/students?page=${page}&limit=${limit}`);
      setStudents(response.data.data);
      setTotalPages(response.data.meta.total_pages);
      setTotalRecords(response.data.meta.total_records);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [page]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setErrorMessage('All form fields are required.');
      return;
    }

    try {
      if (editingStudentId) {
        await axios.put(`http://localhost:5000/students/${editingStudentId}`, {
          first_name: firstName,
          last_name: lastName,
          email: email
        });
        setEditingStudentId(null);
      } else {
        await axios.post('http://localhost:5000/students', {
          first_name: firstName,
          last_name: lastName,
          email: email
        });
        setPage(1);
      }

      setFirstName('');
      setLastName('');
      setEmail('');
      fetchStudents();
    } catch (error) {
      if (error.response && error.response.data.error) {
        setErrorMessage(error.response.data.error);
      } else {
        setErrorMessage('Failed to save student profile.');
      }
    }
  };

  const handleViewDetails = async (id) => {
    try {
      const response = await axios.get(`http://localhost:5000/students/${id}`);
      setSelectedStudent(response.data);
    } catch (error) {
      console.error("Error fetching student profiles details:", error);
    }
  };

  const handleAddMarks = async (e) => {
    e.preventDefault();
    if (!subjectName.trim() || !score) return;

    try {
      await axios.post(`http://localhost:5000/students/${selectedStudent.id}/marks`, {
        subject_name: subjectName,
        score: parseFloat(score),
        exam_date: examDate || null
      });
      setSubjectName('');
      setScore('');
      setExamDate('');
      handleViewDetails(selectedStudent.id);
    } catch (error) {
      console.error("Error adding marks record:", error);
    }
  };

  const handleEditClick = (student) => {
    setEditingStudentId(student.id);
    setFirstName(student.first_name);
    setLastName(student.last_name);
    setEmail(student.email);
  };

  const handleCancelEdit = () => {
    setEditingStudentId(null);
    setFirstName('');
    setLastName('');
    setEmail('');
    setErrorMessage('');
  };

  const handleDeleteStudent = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/students/${id}`);
      if (selectedStudent && selectedStudent.id === id) {
        setSelectedStudent(null);
      }
      if (students.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        fetchStudents();
      }
    } catch (error) {
      console.error("Error deleting student:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
          Student Management Dashboard
        </h1>

        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">
            {editingStudentId ? 'Edit Student Details' : 'Add New Student'}
          </h2>
          
          {errorMessage && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">First Name</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="John"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Last Name</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="john.doe@example.com"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className={`w-full text-white font-medium p-2 rounded-md transition duration-200 ${
                  editingStudentId ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {editingStudentId ? 'Update' : 'Add Student'}
              </button>
              {editingStudentId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium p-2 rounded-md"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="bg-white rounded-lg shadow-md overflow-hidden lg:col-span-2">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-700">Registered Students</h2>
              <span className="text-sm bg-gray-200 text-gray-700 px-3 py-1 rounded-full font-medium">
                Total Records: {totalRecords}
              </span>
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm font-semibold uppercase">
                  <th className="p-4">ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {students.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-8 text-center text-gray-400">
                      No student records found.
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50 transition duration-150">
                      <td className="p-4 font-medium">{student.id}</td>
                      <td className="p-4">{student.first_name} {student.last_name}</td>
                      <td className="p-4 text-sm">{student.email}</td>
                      <td className="p-4 text-center flex justify-center gap-2">
                        <button
                          onClick={() => handleViewDetails(student.id)}
                          className="bg-blue-100 hover:bg-blue-200 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-md"
                        >
                          View Marks
                        </button>
                        <button
                          onClick={() => handleEditClick(student)}
                          className="bg-yellow-100 hover:bg-yellow-200 text-yellow-700 text-xs font-medium px-2.5 py-1 rounded-md"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(student.id)}
                          className="bg-red-100 hover:bg-red-200 text-red-600 text-xs font-medium px-2.5 py-1 rounded-md"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="bg-white border border-gray-300 text-gray-700 text-sm px-3 py-1.5 rounded-md hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="bg-white border border-gray-300 text-gray-700 text-sm px-3 py-1.5 rounded-md hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>

          {selectedStudent && (
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 animate-fadeIn">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{selectedStudent.first_name}'s Marks</h2>
                  <p className="text-xs text-gray-500">{selectedStudent.email}</p>
                </div>
                <button 
                  onClick={() => setSelectedStudent(null)} 
                  className="text-gray-400 hover:text-gray-600 font-bold text-lg"
                >
                  ✕
                </button>
              </div>

              <div className="mb-6 max-h-48 overflow-y-auto border-b border-gray-100 pb-4">
                {selectedStudent.marks && selectedStudent.marks.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">No marks added yet.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedStudent.marks?.map((m) => (
                      <div key={m.id} className="flex justify-between items-center bg-gray-50 p-2 rounded-md border border-gray-100">
                        <span className="text-sm font-medium text-gray-700">{m.subject_name}</span>
                        <span className="text-sm font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                          {m.score}/100
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={handleAddMarks} className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Add Subject Mark</h3>
                <div>
                  <input
                    type="text"
                    required
                    placeholder="Subject (e.g. Mathematics)"
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    className="w-full text-sm p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    placeholder="Score"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    className="w-full text-sm p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full text-sm p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-gray-800 hover:bg-gray-900 text-white text-sm font-medium py-2 rounded-md transition"
                >
                  Save Subject Mark
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;