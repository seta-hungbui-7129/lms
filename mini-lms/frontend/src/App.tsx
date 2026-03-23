import { useEffect, useState } from 'react';
import { createParent, createStudent, getClasses, registerForClass, createClass, createSubscription, getSubscription, cancelRegistration, getParents, getStudents } from './api';
import './index.css';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function App() {
  const [parents, setParents] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);

  const [parentForm, setParentForm] = useState({ name: '', phone: '', email: '' });
  const [studentForm, setStudentForm] = useState({ name: '', dob: '', gender: 'Male', current_grade: '', parent_id: '' });
  const [classForm, setClassForm] = useState({ name: '', subject: '', day_of_week: 'Monday', time_slot: '', teacher_name: '', max_students: 10 });
  
  const [regForm, setRegForm] = useState({ classId: '', studentId: '' });
  const [cancelRegId, setCancelRegId] = useState('');
  
  const [subForm, setSubForm] = useState({ student_id: '', package_name: 'Premium', start_date: '', end_date: '', total_sessions: 10 });
  const [checkSubId, setCheckSubId] = useState('');
  const [subData, setSubData] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [clsData, pData, sData] = await Promise.all([
        getClasses(),
        getParents(),
        getStudents()
      ]);
      setClasses(clsData);
      setParents(pData);
      setStudents(sData);
    } catch (e) {
      console.error(e);
    }
  };

  const onAddParent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createParent(parentForm);
      alert(`Parent created with ID: ${res.id}`);
      setParentForm({ name: '', phone: '', email: '' });
      setParents([...parents, res]);
    } catch (e: any) { alert('Error creating parent: ' + e?.response?.data?.error); }
  };

  const onAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createStudent(studentForm);
      alert(`Student created with ID: ${res.id}`);
      setStudentForm({ ...studentForm, name: '', current_grade: '', dob: '' });
    } catch (e: any) { alert('Error creating student: ' + e?.response?.data?.error); }
  };

  const onAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createClass({ ...classForm, max_students: Number(classForm.max_students) });
      alert(`Class created with ID: ${res.id}`);
      fetchData();
    } catch (e: any) { alert('Error creating class: ' + e?.response?.data?.error); }
  };

  const onRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerForClass(regForm.classId, regForm.studentId);
      alert('Registered successfully!');
      fetchData();
    } catch (e: any) { alert('Registration error: ' + e?.response?.data?.error); }
  };

  const onCancelReg = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await cancelRegistration(cancelRegId);
      alert(`Registration cancelled. Refunded: ${res.refunded}`);
      fetchData();
    } catch (e: any) { alert('Cancel error: ' + e?.response?.data?.error); }
  };

  const onAddSub = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createSubscription({ ...subForm, total_sessions: Number(subForm.total_sessions) });
      alert(`Subscription created with ID: ${res.id}`);
    } catch (e: any) { alert('Sub error: ' + e?.response?.data?.error); }
  };

  const onCheckSub = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await getSubscription(checkSubId);
      setSubData(res);
    } catch (e: any) { alert('Not found: ' + e?.response?.data?.error); setSubData(null); }
  };

  return (
    <div className="container">
      <h1>Mini LMS Testing Dashboard</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div className="card">
          <h2>1. Add Parent</h2>
          <form onSubmit={onAddParent}>
            <div className="form-group"><label>Name</label><input value={parentForm.name} onChange={e => setParentForm({...parentForm, name: e.target.value})} required /></div>
            <div className="form-group"><label>Phone</label><input value={parentForm.phone} onChange={e => setParentForm({...parentForm, phone: e.target.value})} required /></div>
            <div className="form-group"><label>Email</label><input type="email" value={parentForm.email} onChange={e => setParentForm({...parentForm, email: e.target.value})} required /></div>
            <button type="submit">Create Parent</button>
          </form>
        </div>

        <div className="card">
          <h2>2. Add Student</h2>
          <form onSubmit={onAddStudent}>
            <div className="form-group"><label>Name</label><input value={studentForm.name} onChange={e => setStudentForm({...studentForm, name: e.target.value})} required /></div>
            <div className="form-group"><label>Date of Birth</label><input type="date" value={studentForm.dob} onChange={e => setStudentForm({...studentForm, dob: e.target.value})} required /></div>
            <div className="form-group"><label>Grade</label><input value={studentForm.current_grade} onChange={e => setStudentForm({...studentForm, current_grade: e.target.value})} required /></div>
            <div className="form-group"><label>Parent ID</label><input value={studentForm.parent_id} onChange={e => setStudentForm({...studentForm, parent_id: e.target.value})} required /></div>
            <button type="submit">Create Student</button>
          </form>
        </div>

        <div className="card">
          <h2>3. Create Class</h2>
          <form onSubmit={onAddClass}>
            <div className="form-group"><label>Class Name</label><input value={classForm.name} onChange={e => setClassForm({...classForm, name: e.target.value})} required /></div>
            <div className="form-group"><label>Subject</label><input value={classForm.subject} onChange={e => setClassForm({...classForm, subject: e.target.value})} required /></div>
            <div className="form-group">
              <label>Day of Week</label>
              <select value={classForm.day_of_week} onChange={e => setClassForm({...classForm, day_of_week: e.target.value})}>
                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Time Slot (e.g. 10:00-11:00)</label><input value={classForm.time_slot} onChange={e => setClassForm({...classForm, time_slot: e.target.value})} required /></div>
            <div className="form-group"><label>Teacher</label><input value={classForm.teacher_name} onChange={e => setClassForm({...classForm, teacher_name: e.target.value})} required /></div>
            <div className="form-group"><label>Max Students</label><input type="number" value={classForm.max_students} onChange={e => setClassForm({...classForm, max_students: Number(e.target.value)})} required /></div>
            <button type="submit">Create Class</button>
          </form>
        </div>

        <div className="card">
          <h2>4. Create Subscription</h2>
          <form onSubmit={onAddSub}>
            <div className="form-group"><label>Student ID</label><input value={subForm.student_id} onChange={e => setSubForm({...subForm, student_id: e.target.value})} required /></div>
            <div className="form-group"><label>Package Name</label><input value={subForm.package_name} onChange={e => setSubForm({...subForm, package_name: e.target.value})} required /></div>
            <div className="form-group"><label>Start Date</label><input type="date" value={subForm.start_date} onChange={e => setSubForm({...subForm, start_date: e.target.value})} required /></div>
            <div className="form-group"><label>End Date</label><input type="date" value={subForm.end_date} onChange={e => setSubForm({...subForm, end_date: e.target.value})} required /></div>
            <div className="form-group"><label>Total Sessions</label><input type="number" value={subForm.total_sessions} onChange={e => setSubForm({...subForm, total_sessions: Number(e.target.value)})} required /></div>
            <button type="submit">Create Sub</button>
          </form>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div className="card">
          <h2>Parents List</h2>
          <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {parents.map(p => (
              <div key={p.id} style={{ padding: '0.5rem', borderBottom: '1px solid #eee', fontSize: '0.85rem' }}>
                <b>{p.name}</b> - {p.phone}<br/>
                <span style={{color: '#666'}}>ID: {p.id}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h2>Students List</h2>
          <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {students.map(s => (
              <div key={s.id} style={{ padding: '0.5rem', borderBottom: '1px solid #eee', fontSize: '0.85rem' }}>
                <b>{s.name}</b> (Grade: {s.current_grade})<br/>
                <span style={{color: '#666'}}>ID: {s.id}</span>
                <span style={{float: 'right', color: '#2b6cb0'}}>Parent: {s.parent?.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Weekly Class Schedule</h2>
        <div className="schedule-grid">
          {DAYS.map(day => (
            <div key={day} className="day-column">
              <div className="day-header">{day}</div>
              {classes.filter(c => c.day_of_week === day).map(cls => (
                <div key={cls.id} className="class-card">
                  <div className="class-title">{cls.subject} ({cls.name})</div>
                  <div className="class-meta">⏰ {cls.time_slot}</div>
                  <div className="class-meta">👨‍🏫 {cls.teacher_name}</div>
                  <div className="class-meta">👥 {cls.registrations?.length || 0} / {cls.max_students}</div>
                  <div className="class-meta" style={{fontSize: '0.65rem', marginTop: '4px'}}>ID: {cls.id}</div>
                  <div className="class-meta" style={{fontSize: '0.65rem'}}>
                    Reg IDs: {cls.registrations?.map((r:any) => r.id.substring(0,6)).join(', ')}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2rem' }}>
        <div className="card">
          <h2>Register Student to Class</h2>
          <form onSubmit={onRegister}>
            <div className="form-group">
              <label>Student ID</label>
              <input value={regForm.studentId} onChange={e => setRegForm({...regForm, studentId: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Class ID</label>
              <input value={regForm.classId} onChange={e => setRegForm({...regForm, classId: e.target.value})} required />
            </div>
            <button type="submit">Register</button>
          </form>
        </div>

        <div className="card">
          <h2>Cancel Registration</h2>
          <form onSubmit={onCancelReg}>
            <div className="form-group">
              <label>Registration ID</label>
              <input value={cancelRegId} onChange={e => setCancelRegId(e.target.value)} required />
            </div>
            <button type="submit" style={{background: '#e53e3e'}}>Cancel Reg</button>
          </form>
        </div>

        <div className="card">
          <h2>Check Subscription</h2>
          <form onSubmit={onCheckSub}>
            <div className="form-group">
              <label>Subscription ID</label>
              <input value={checkSubId} onChange={e => setCheckSubId(e.target.value)} required />
            </div>
            <button type="submit">Check</button>
          </form>
          {subData && (
            <div style={{marginTop: '1rem', fontSize: '0.85rem'}}>
              <b>Student:</b> {subData.student?.name}<br/>
              <b>Sessions:</b> {subData.used_sessions} / {subData.total_sessions}<br/>
              <b>Expires:</b> {new Date(subData.end_date).toLocaleDateString()}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

export default App;
