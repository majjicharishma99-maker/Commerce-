import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { RightSidebar } from './components/RightSidebar';
import { ToastContainer, ToastMessage } from './components/Toast';
import { CreatePostModal } from './components/CreatePostModal';
import { EditProfileModal } from './components/EditProfileModal';
import { NotificationsModal } from './components/NotificationsModal';

import { HomeFeedPage } from './pages/HomeFeedPage';
import { ProfilePage } from './pages/ProfilePage';
import { UserProfilePage } from './pages/UserProfilePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SearchPage } from './pages/SearchPage';
import { PostDetailPage } from './pages/PostDetailPage';

function MainApp() {
  const [activePage, setActivePage] = useState<string>('feed');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modals
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const renderContent = () => {
    if (activePage === 'feed') {
      return (
        <HomeFeedPage
          onNavigate={setActivePage}
          onOpenCreatePost={() => setIsCreatePostOpen(true)}
          showToast={showToast}
        />
      );
    }

    if (activePage === 'profile') {
      return (
        <ProfilePage
          onNavigate={setActivePage}
          onOpenEditProfile={() => setIsEditProfileOpen(true)}
          showToast={showToast}
        />
      );
    }

    if (activePage.startsWith('user/')) {
      const userId = activePage.replace('user/', '');
      return (
        <UserProfilePage
          userId={userId}
          onNavigate={setActivePage}
          showToast={showToast}
        />
      );
    }

    if (activePage.startsWith('post/')) {
      const postId = activePage.replace('post/', '');
      return (
        <PostDetailPage
          postId={postId}
          onNavigate={setActivePage}
          showToast={showToast}
        />
      );
    }

    if (activePage.startsWith('search')) {
      const queryParam = activePage.includes('?q=')
        ? decodeURIComponent(activePage.split('?q=')[1])
        : '';
      return (
        <SearchPage
          initialQuery={queryParam}
          onNavigate={setActivePage}
          showToast={showToast}
        />
      );
    }

    if (activePage === 'login') {
      return <LoginPage onNavigate={setActivePage} showToast={showToast} />;
    }

    if (activePage === 'register') {
      return <RegisterPage onNavigate={setActivePage} showToast={showToast} />;
    }

    return (
      <HomeFeedPage
        onNavigate={setActivePage}
        onOpenCreatePost={() => setIsCreatePostOpen(true)}
        showToast={showToast}
      />
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white transition-colors">
      {/* Top Navigation */}
      <Navbar
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onNavigate={setActivePage}
        activePage={activePage}
      />

      {/* Main Layout Area */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
        {/* Sidebar */}
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          onOpenCreatePost={() => setIsCreatePostOpen(true)}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
        />

        {/* Main Feed/View Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {renderContent()}
        </main>

        {/* Right Widget Sidebar */}
        <RightSidebar onNavigate={setActivePage} showToast={showToast} />
      </div>

      {/* Modals */}
      <CreatePostModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
        onPostCreated={() => {
          setActivePage('feed');
        }}
        showToast={showToast}
      />

      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        showToast={showToast}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        onNavigate={setActivePage}
        showToast={showToast}
      />

      {/* Global Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
