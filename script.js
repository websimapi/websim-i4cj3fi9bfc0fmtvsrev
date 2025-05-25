import confetti from 'canvas-confetti';

const gubbyImage = document.getElementById('gubby-image');
const gubbyStatus = document.getElementById('gubby-status');
const gubbyContainer = document.getElementById('gubby-container'); 
const messageInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-message');
const tryAgainButton = document.getElementById('try-again-button'); 

const modeToggleButton = document.getElementById('mode-toggle-button');
const currentModeText = document.getElementById('current-mode-text');
const pillImage = document.getElementById('pill-image');

let annoyanceLevel = 0;
const maxAnnoyance = 100;
let hasTriggeredMad = false; 

let isHardMode = false; 

let conversationHistory = [];
const maxHistoryLength = 10; 

let pillEatingInterval = null;
const pillEatingIntervalTime = 8000; 
const pillAnnoyanceDecrease = 2; 

function updateGubbyMoodDisplay() {
    gubbyContainer.classList.remove('annoyed', 'very-annoyed', 'mad');

    if (annoyanceLevel >= maxAnnoyance) {
        gubbyStatus.textContent = "Gubby is MAD!"; 
        gubbyContainer.classList.add('mad');
        gubbyImage.style.pointerEvents = 'none';
        sendButton.disabled = true;
        messageInput.disabled = true;
        messageInput.placeholder = "Gubby is too mad to talk...";

        tryAgainButton.classList.remove('hidden');

        if (!hasTriggeredMad) {
            hasTriggeredMad = true;
            triggerConfetti();
        }

    } else if (annoyanceLevel > 60) {
        gubbyStatus.textContent = "Gubby is shaking with anger!"; 
        gubbyContainer.classList.add('very-annoyed');
        gubbyImage.style.pointerEvents = 'auto';
        sendButton.disabled = false;
        messageInput.disabled = false;
        messageInput.placeholder = "Say something to Gubby...";
        hasTriggeredMad = false; 

        tryAgainButton.classList.add('hidden');
    } else if (annoyanceLevel > 30) {
        gubbyStatus.textContent = "Gubby looks annoyed..."; 
        gubbyContainer.classList.add('annoyed');
        gubbyImage.style.pointerEvents = 'auto';
        sendButton.disabled = false;
        messageInput.disabled = false;
        messageInput.placeholder = "Say something to Gubby...";
        hasTriggeredMad = false; 

        tryAgainButton.classList.add('hidden');
    } else {
        gubbyStatus.textContent = "Gubby is feeling okay..."; 
        gubbyImage.style.pointerEvents = 'auto';
        sendButton.disabled = false;
        messageInput.disabled = false;
        messageInput.placeholder = "Say something to Gubby...";
        hasTriggeredMad = false; 

        tryAgainButton.classList.add('hidden');
    }

    updateModeDisplay();
}

function triggerConfetti() {
    const defaults = {
        spread: 360,
        ticks: 100,
        gravity: 0.7,
        decay: 0.95,
        startVelocity: 30,
        scalar: 0.8,
        colors: ['#ff0000', '#cc0000', '#800000'] 
    };

    confetti({
        ...defaults,
        particleCount: 80,
        origin: { x: 0.5, y: 0.4 } 
    });

    confetti({
        ...defaults,
        particleCount: 50,
        angle: 60, 
        origin: { x: 0, y: 0.6 }
    });

    confetti({
        ...defaults,
        particleCount: 50,
        angle: 120, 
        origin: { x: 1, y: 0.6 }
    });
}

function increaseAnnoyance(amount) {
    annoyanceLevel = Math.min(maxAnnoyance, annoyanceLevel + amount);
    console.log(`Annoyance: ${annoyanceLevel}`);
}

function decreaseAnnoyance(amount) {
    annoyanceLevel = Math.max(0, annoyanceLevel - amount);
    console.log(`Annoyance: ${annoyanceLevel}`);
}

gubbyImage.addEventListener('click', () => {
    if (annoyanceLevel < maxAnnoyance) {
        increaseAnnoyance(5); 
        gubbyStatus.textContent = "Hey, don't poke me!"; 
        setTimeout(updateGubbyMoodDisplay, 1500);
    }
});

sendButton.addEventListener('click', async () => {
    const message = messageInput.value.trim();
    if (!message || annoyanceLevel >= maxAnnoyance) {
        return; 
    }

    conversationHistory.push({ role: "user", content: message });
    conversationHistory = conversationHistory.slice(-maxHistoryLength); 

    sendButton.disabled = true; 
    messageInput.disabled = true;
    gubbyStatus.textContent = "Gubby is thinking..."; 

    try {
        const sentimentCompletion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `Analyze the following text message directed at a creature named Gubby. Determine if the message is positive, neutral, or negative/insulting towards Gubby.
                    Respond directly with JSON, following this schema, and no other text:
                    {
                      "sentiment": "positive" | "neutral" | "negative"
                    }`,
                },
                {
                    role: "user",
                    content: message,
                },
            ],
            json: true,
        });

        const sentimentResult = JSON.parse(sentimentCompletion.content);
        console.log("Sentiment analysis result:", sentimentResult);

        if (sentimentResult.sentiment === 'negative') {
            increaseAnnoyance(20);
        } else if (sentimentResult.sentiment === 'positive') {
            decreaseAnnoyance(5); 
        } else { 
        }

        let gubbyPersona = `You are Gubby, a small, low-poly white creature. Your mood is currently affected by how annoyed you are.
        Annoyance Level: ${annoyanceLevel}/${maxAnnoyance}.
        - If annoyance is 0-30, you are feeling okay and might respond simply or neutrally.
        - If annoyance is 31-60, you are getting annoyed and might be a bit grumpy or short.
        - If annoyance is 61-99, you are very annoyed and might be agitated, shaking, or speak angrily.
        - If annoyance is 100 or more, you are mad and might refuse to talk, yell, or be extremely dismissive.
        Respond briefly (1-2 sentences) as Gubby to the user's last message. Do not use emojis.`;

        const responseCompletion = await websim.chat.completions.create({
            messages: [
                { role: "system", content: gubbyPersona },
                ...conversationHistory.slice(-4), 
            ],
        });

        const gubbyResponse = responseCompletion.content.trim();
        console.log("Gubby's response:", gubbyResponse);

        gubbyStatus.textContent = gubbyResponse;

        conversationHistory.push({ role: "assistant", content: gubbyResponse });
        conversationHistory = conversationHistory.slice(-maxHistoryLength);

    } catch (error) {
        console.error("Error calling LLM:", error);
        gubbyStatus.textContent = "Gubby is confused..."; 
        conversationHistory.push({ role: "assistant", content: "Gubby is confused..." }); 
        conversationHistory = conversationHistory.slice(-maxHistoryLength);
    } finally {
        messageInput.value = ''; 
        sendButton.disabled = false; 
        messageInput.disabled = false;
        setTimeout(updateGubbyMoodDisplay, 3000); 
    }
});

messageInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter' && !sendButton.disabled) {
        event.preventDefault(); 
        sendButton.click(); 
    }
});

tryAgainButton.addEventListener('click', () => {
    resetGame();
});

function resetGame() {
    annoyanceLevel = 0;
    hasTriggeredMad = false;
    conversationHistory = [];

    gubbyImage.style.pointerEvents = 'auto';
    sendButton.disabled = false;
    messageInput.disabled = false;
    messageInput.value = '';
    messageInput.placeholder = "Say something to Gubby...";

    updateGubbyMoodDisplay();
}

modeToggleButton.addEventListener('click', () => {
    isHardMode = !isHardMode; 
    updateModeDisplay(); 
});

function updateModeDisplay() {
    if (isHardMode) {
        currentModeText.textContent = "Current Mode: Hard";
        modeToggleButton.textContent = "Switch to Normal Mode";
        pillImage.classList.remove('hidden'); 
        pillImage.style.pointerEvents = 'none'; 

        if (pillEatingInterval === null) {
            pillEatingInterval = setInterval(() => {
                if (annoyanceLevel > 0) { 
                    decreaseAnnoyance(pillAnnoyanceDecrease);
                    updateGubbyMoodDisplay();
                }
            }, pillEatingIntervalTime);
            console.log("Automatic pill eating started.");
        }

    } else { 
        currentModeText.textContent = "Current Mode: Normal";
        modeToggleButton.textContent = "Switch to Hard Mode";
        pillImage.classList.add('hidden'); 
        pillImage.style.pointerEvents = 'none'; 

        if (pillEatingInterval !== null) {
            clearInterval(pillEatingInterval);
            pillEatingInterval = null;
            console.log("Automatic pill eating stopped.");
        }
    }
}

updateGubbyMoodDisplay(); 
updateModeDisplay(); 