export default function Footer() {
  return (
    <footer className="border-t border-surface-200 dark:border-surface-800 py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs text-surface-400 dark:text-surface-500 text-center">
          &copy; {new Date().getFullYear()} Khalid Al-Absi
        </p>
      </div>
    </footer>
  )
}
