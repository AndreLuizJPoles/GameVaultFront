import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/app/AppShell'
import { AchievementsPage } from '@/features/achievements/pages/AchievementsPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { FeedPage } from '@/features/feed/pages/FeedPage'
import { ExplorePage } from '@/features/games/pages/ExplorePage'
import { GameDetailPage } from '@/features/games/pages/GameDetailPage'
import { HomePage } from '@/features/games/pages/HomePage'
import { LibraryPage } from '@/features/library/pages/LibraryPage'
import { ListDetailPage } from '@/features/lists/pages/ListDetailPage'
import { ListsPage } from '@/features/lists/pages/ListsPage'
import { NotificationsPage } from '@/features/notifications/pages/NotificationsPage'
import { RankingsPage } from '@/features/rankings/pages/RankingsPage'
import { RecommendationsPage } from '@/features/recommendations/pages/RecommendationsPage'
import { StatisticsPage } from '@/features/stats/pages/StatisticsPage'
import { ProfileSettingsPage } from '@/features/users/pages/ProfileSettingsPage'
import { PublicProfilePage } from '@/features/users/pages/PublicProfilePage'
import { GuestRoute } from '@/shared/components/GuestRoute'
import { ProtectedRoute } from '@/shared/components/ProtectedRoute'

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/cadastro', element: <RegisterPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/feed', element: <FeedPage /> },
          { path: '/explorar', element: <ExplorePage /> },
          { path: '/jogo/:slug', element: <GameDetailPage /> },
          { path: '/biblioteca', element: <LibraryPage /> },
          { path: '/listas', element: <ListsPage /> },
          { path: '/listas/:id', element: <ListDetailPage /> },
          { path: '/rankings', element: <RankingsPage /> },
          { path: '/recomendacoes', element: <RecommendationsPage /> },
          { path: '/estatisticas', element: <StatisticsPage /> },
          { path: '/conquistas', element: <AchievementsPage /> },
          { path: '/u/:username', element: <PublicProfilePage /> },
          { path: '/perfil', element: <ProfileSettingsPage /> },
          { path: '/configuracoes', element: <ProfileSettingsPage /> },
          { path: '/notificacoes', element: <NotificationsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
