export default function displayTime(sec, format) {
    const totalSeconds = Math.max(0, Math.floor(Number(sec) || 0));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (!format) {
        return `${days > 0 ? days + 'd ' : ''}${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    const parts = [];
    if (format.includes('d') && days > 0) parts.push(`${days}d`);
    if (format.includes('h') && hours > 0) parts.push(`${hours}h`);
    if (format.includes('m') && minutes > 0) parts.push(`${minutes}m`);
    if (format.includes('s') && seconds > 0) parts.push(`${seconds}s`);
    return parts.join(' ');
}