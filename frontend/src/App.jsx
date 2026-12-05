import Login from "./pages/auth/Login" 
import { BrowserRouter, Routes, Route } from "react-router-dom"
import StudentLayout from "./layouts/studentLayout"
import StudentDashboard from "./pages/student/StudentDashboard"
import StudentHomework from "./pages/student/StudentHomework"
import StudentMessages from "./pages/student/StudentMessages"
import StudentAIAssistant from "./pages/student/StudentAIAssistant"
import Signin from "./pages/auth/signin"
import ForgetPwd from "./pages/auth/forgetPwd"
import TeacherLayout from "./layouts/teacherLayout"
import TeacherDashboard from "./pages/teacher/TeacherDashboard"
import TeacherHomework from "./pages/teacher/TeacherHomework"
import TeacherMessages from "./pages/teacher/TeacherMessages"
import TeacherAIAssistant from "./pages/teacher/TeacherAIAssistant"
import ParentLayout from "./layouts/parentLayout"
import ParentDashboard from "./pages/parent/ParentDashboard"
import ParentHomework from "./pages/parent/ParentHomework"
import ParentAIAssistant from "./pages/parent/ParentAIAssistant"
import ParentMessages from "./pages/parent/ParentMessages"
import TeacherClasses from "./pages/teacher/TeacherClasses"
import ParentMyChild from "./pages/parent/ParentMyChild"

function App() {

  return (
    <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signin" element={<Signin/>}/>
          <Route path="/forgetPwd" element={<ForgetPwd/>}/>

          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<StudentDashboard />} />
            <Route path="homework" element={<StudentHomework />} />
            <Route path="message" element={<StudentMessages />} />
            <Route path="aiassistant" element={<StudentAIAssistant />} />
          </Route>

          <Route path="/teacher" element={<TeacherLayout />}>
            <Route index element={<TeacherDashboard />} />
            <Route path="classes" element={<TeacherClasses/>}/>
            <Route path="homework" element={<TeacherHomework />} />
            <Route path="message" element={<TeacherMessages />} />
            <Route path="aiassistant" element={<TeacherAIAssistant />} />
          </Route>

          <Route path="/parent" element={<ParentLayout />}>
            <Route index element={<ParentDashboard />} />
            <Route path="mychild" element={<ParentMyChild />} />
            <Route path="homework" element={<ParentHomework />} />
            <Route path="message" element={<ParentMessages />} />
            <Route path="aiassistant" element={<ParentAIAssistant />} />
          </Route>
    
        </Routes>
      </BrowserRouter>
  )
}

export default App
