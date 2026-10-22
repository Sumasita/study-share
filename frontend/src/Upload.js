import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Sends the login token so the server knows who is uploading
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

function Upload() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [semester, setSemester] = useState('');
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please select a file!');

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('semester', semester);
    formData.append('file', file);

    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('http://localhost:5000/api/resources/upload', {
        method: 'POST',
        headers: authHeaders(),
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        setIsError(false);
        setMessage('Resource uploaded! It will appear after admin approval.');
        setTimeout(() => navigate('/dashboard'), 2500);
      } else {
        setIsError(true);
        setMessage(data.message);
      }
    } catch (err) {
      setIsError(true);
      setMessage('Could not reach the server. Please try again!');
    }
    setLoading(false);
  };

  return (
    <div style={{ fontFamily: 'Arial', minHeight: '100vh', backgroundColor: '#f0f2f5' }}>
      
      {/* NAVBAR */}
      <div style={{ backgroundColor: '#1F4E79', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: 'white', margin: 0 }}>📚 Study Share</h2>
        <button onClick={() => navigate('/dashboard')} style={{ padding: '8px 16px', backgroundColor: 'white', color: '#1F4E79', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
          Back to Dashboard
        </button>
      </div>

      {/* FORM */}
      <div style={{ maxWidth: '600px', margin: '40px auto', backgroundColor: 'white', padding: '40px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
        <h2 style={{ color: '#1F4E79', marginTop: 0 }}>Upload Resource</h2>
        
        {message && (
          <div style={{ padding: '10px', backgroundColor: isError ? '#FFC7CE' : '#C6EFCE', color: isError ? '#9C0006' : '#375623', borderRadius: '5px', marginBottom: '20px' }}>
            {message}
          </div>
        )}

        <form onSubmit={handleUpload}>
          <label style={{ color: '#333', fontWeight: 'bold' }}>Title</label>
          <input
            type="text"
            placeholder="Resource title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ width: '100%', padding: '10px', marginBottom: '15px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '14px', boxSizing: 'border-box' }}
          />

          <label style={{ color: '#333', fontWeight: 'bold' }}>Description</label>
          <textarea
            placeholder="Brief description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            style={{ width: '100%', padding: '10px', marginBottom: '15px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '14px', boxSizing: 'border-box' }}
          />

          <label style={{ color: '#333', fontWeight: 'bold' }}>Department</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            style={{ width: '100%', padding: '10px', marginBottom: '15px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '14px', boxSizing: 'border-box' }}
          >
            <option value="">Select Department</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Software Engineering">Software Engineering</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Electrical Engineering">Electrical Engineering</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Business Administration">Business Administration</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="English">English</option>
          </select>

          <label style={{ color: '#333', fontWeight: 'bold' }}>Semester</label>
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            required
            style={{ width: '100%', padding: '10px', marginBottom: '15px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '14px', boxSizing: 'border-box' }}
          >
            <option value="">Select Semester</option>
            <option value="Semester 1">Semester 1</option>
            <option value="Semester 2">Semester 2</option>
            <option value="Semester 3">Semester 3</option>
            <option value="Semester 4">Semester 4</option>
            <option value="Semester 5">Semester 5</option>
            <option value="Semester 6">Semester 6</option>
            <option value="Semester 7">Semester 7</option>
            <option value="Semester 8">Semester 8</option>
          </select>

          <label style={{ color: '#333', fontWeight: 'bold' }}>File</label>
          <input
            type="file"
            accept=".pdf,.docx,.pptx,.png,.jpg"
            onChange={(e) => setFile(e.target.files[0])}
            required
            style={{ width: '100%', padding: '10px', marginBottom: '20px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '14px', boxSizing: 'border-box' }}
          />

          <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', backgroundColor: '#1F4E79', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Uploading...' : 'Upload Resource'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Upload;