export default function Footer() {
  return (
    <footer className="border-t border-gray-100 mt-16">
      <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between text-sm text-gray-500">
        <span>© {new Date().getFullYear()} LifeLink. Every drop counts.</span>
        <span>Made for connecting donors and patients.</span>
      </div>
    </footer>
  );
}
