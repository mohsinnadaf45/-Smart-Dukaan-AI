import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ScanBarcode } from 'lucide-react';
import Header from '../components/common/Header';
import BottomNavigation from '../components/common/BottomNavigation';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      <Header title="Page Not Found" showBack />

      <main className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-16 text-center">
        <span className="rounded-2xl bg-brand-50 px-4 py-2 text-3xl font-extrabold text-brand-700">
          404
        </span>
        <h2 className="mt-4 text-xl font-extrabold text-slate-900">
          Screen Not Found
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          The page you requested does not exist in Smart Dukaan AI.
        </p>

        <div className="mt-6 flex w-full gap-3">
          <Link to="/" className="btn-secondary flex-1">
            <Home className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
          <Link to="/scanner" className="btn-primary flex-1">
            <ScanBarcode className="h-4 w-4" />
            <span>Scanner</span>
          </Link>
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
}
