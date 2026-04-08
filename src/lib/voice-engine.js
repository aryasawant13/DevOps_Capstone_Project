// ═══════════════════════════════════════════════════════════════
// WHISPER + ELEVENLABS MODULE — Voice Engine
// Browser Speech APIs for voice search and PA announcements
// ═══════════════════════════════════════════════════════════════

/**
 * Format flight status into airport PA-style announcement text
 */
export function formatAnnouncement(flight) {
    if (!flight) return '';

    const airline = flight.airline?.name || flight.airlineCode;
    const flightNum = flight.flightNumber;
    const origin = flight.originAirport?.city || flight.origin;
    const dest = flight.destAirport?.city || flight.destination;

    switch (flight.status) {
        case 'boarding':
            return `Attention please. ${airline} flight ${flightNum} to ${dest} is now boarding at gate ${flight.gate}. All passengers please proceed to the gate immediately. Thank you.`;

        case 'delayed':
            return `Attention please. We regret to inform you that ${airline} flight ${flightNum} from ${origin} to ${dest} has been delayed by ${flight.delayMinutes} minutes. The revised departure time will be announced shortly. We apologize for the inconvenience.`;

        case 'cancelled':
            return `Attention please. ${airline} flight ${flightNum} from ${origin} to ${dest} has been cancelled. Passengers are requested to contact the ${airline} customer service desk for rebooking assistance. We apologize for the inconvenience.`;

        case 'landed':
            return `${airline} flight ${flightNum} from ${origin} has landed. Welcome to ${dest}.`;

        case 'on_time':
            return `${airline} flight ${flightNum} from ${origin} to ${dest} is on schedule. Estimated departure at gate ${flight.gate}.`;

        default:
            return `${airline} flight ${flightNum}: ${origin} to ${dest}. Status: ${flight.statusText || flight.status}.`;
    }
}

/**
 * Speak text using browser SpeechSynthesis API
 */
export function speak(text, onEnd) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return false;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.pitch = 0.9;
    utterance.volume = 1;

    // Try to find a professional-sounding voice
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v =>
        v.name.includes('Samantha') ||
        v.name.includes('Karen') ||
        v.name.includes('Daniel') ||
        v.lang.startsWith('en')
    );
    if (preferred) utterance.voice = preferred;

    if (onEnd) utterance.onend = onEnd;

    window.speechSynthesis.speak(utterance);
    return true;
}

/**
 * Start voice recognition (returns a cleanup function)
 */
export function startVoiceRecognition(onResult, onError) {
    if (typeof window === 'undefined') return null;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        if (onError) onError('Speech recognition not supported in this browser');
        return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (onResult) onResult(transcript);
    };

    recognition.onerror = (event) => {
        if (onError) onError(event.error);
    };

    recognition.start();

    return () => recognition.stop();
}
