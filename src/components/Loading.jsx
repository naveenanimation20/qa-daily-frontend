import Spinner from './ui/Spinner';

export default function Loading({ label = 'Loading…', fullScreen = true }) {
  return (
    <div className={`flex items-center justify-center ${fullScreen ? 'min-h-screen' : 'py-16'}`}>
      <div className="flex flex-col items-center gap-4">
        <Spinner size={36} className="border-[3px]" />
        <p className="text-sm text-muted">{label}</p>
      </div>
    </div>
  );
}
