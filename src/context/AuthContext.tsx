import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, GradeLevel } from '../types';
import { DEMO_STUDENT, DEMO_TEACHER, DEMO_PARENT, DEMO_ADMIN } from '../data/demoData';

interface AuthContextType {
  currentUser: UserProfile;
  currentRole: UserRole;
  isAuthenticated: boolean;
  switchRole: (role: UserRole) => void;
  login: (email: string, role?: UserRole) => void;
  logout: () => void;
  register: (name: string, email: string, grade?: GradeLevel) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  completeOnboarding: (data: {
    grade: GradeLevel;
    province: string;
    enrolledSubjectIds: string[];
    targetMarks: Record<string, number>;
  }) => void;
  isOnboarded: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('studyforge_user');
    return saved ? JSON.parse(saved) : DEMO_STUDENT;
  });

  const [isOnboarded, setIsOnboarded] = useState<boolean>(() => {
    const saved = localStorage.getItem('studyforge_onboarded');
    return saved ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem('studyforge_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('studyforge_onboarded', JSON.stringify(isOnboarded));
  }, [isOnboarded]);

  const switchRole = (role: UserRole) => {
    if (role === 'student') setCurrentUser(DEMO_STUDENT);
    else if (role === 'teacher') setCurrentUser(DEMO_TEACHER);
    else if (role === 'parent') setCurrentUser(DEMO_PARENT);
    else if (role === 'admin') setCurrentUser(DEMO_ADMIN);
  };

  const login = (email: string, role: UserRole = 'student') => {
    switchRole(role);
  };

  const logout = () => {
    // Reset to student view
    setCurrentUser(DEMO_STUDENT);
  };

  const register = (name: string, email: string, grade: GradeLevel = 10) => {
    const newUser: UserProfile = {
      ...DEMO_STUDENT,
      id: 'usr-' + Date.now(),
      name,
      email,
      grade,
      streakDays: 1,
      totalStudyMinutes: 0,
      points: 100,
      createdAt: new Date().toISOString(),
    };
    setCurrentUser(newUser);
    setIsOnboarded(false);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setCurrentUser((prev) => ({ ...prev, ...updates }));
  };

  const completeOnboarding = (data: {
    grade: GradeLevel;
    province: string;
    enrolledSubjectIds: string[];
    targetMarks: Record<string, number>;
  }) => {
    setCurrentUser((prev) => ({
      ...prev,
      grade: data.grade,
      province: data.province,
      enrolledSubjectIds: data.enrolledSubjectIds,
      targetMarks: data.targetMarks,
    }));
    setIsOnboarded(true);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole: currentUser.role,
        isAuthenticated: true,
        switchRole,
        login,
        logout,
        register,
        updateProfile,
        completeOnboarding,
        isOnboarded,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
