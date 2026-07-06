/* ==========================================================================
   ROCK · PAPER · SCISSORS — ARENA
   ----------------------------------------------------------------------
   IMPORTANT: The original game logic (comp choice generation, win/lose/
   draw calculation, score updating) is preserved exactly as it was and is
   clearly marked below. Every new feature — round counter, choice preview,
   reset, sound, theme — is added ADDITIVELY around that original logic and
   never changes what it computes or how scores are tallied.
   ========================================================================== */

/* ---------------------------------------------------------------------
   ORIGINAL GAME STATE (unchanged)
   --------------------------------------------------------------------- */
let UserScore = document.querySelector('#user-score');
let CompScore = document.querySelector('#comp-score');
let US=0;
let CS=0;
const choices = document.querySelectorAll('.choice');
let Msg = document.querySelector('#msg');

/* ---------------------------------------------------------------------
   NEW: element references for the added UI (round counter, face-off
   preview, reset, sound, theme). None of these affect game state.
   --------------------------------------------------------------------- */
const roundCounterEl   = document.querySelector('#round-counter');
const playerChoiceImg  = document.querySelector('#player-choice-img');
const playerPlaceholder= document.querySelector('#player-placeholder');
const compChoiceImg    = document.querySelector('#comp-choice-img');
const compPlaceholder  = document.querySelector('#comp-placeholder');
const resetBtn         = document.querySelector('#reset-btn');
const themeToggleBtn   = document.querySelector('#theme-toggle');
const soundToggleBtn   = document.querySelector('#sound-toggle');
const playerScoreCard  = document.querySelector('.score-card--player');
const compScoreCard    = document.querySelector('.score-card--computer');

const soundClick = document.querySelector('#sound-click');
const soundWin   = document.querySelector('#sound-win');
const soundLose  = document.querySelector('#sound-lose');
const soundDraw  = document.querySelector('#sound-draw');

const imageForChoice = {
  rock:'image/rock.png',
  paper:'image/paper.png',
  scissors:'image/scissors.png'
};

let round = 1;          // NEW: round counter state
let isMuted = false;    // NEW: sound state

/* ---------------------------------------------------------------------
   NEW: small helpers (purely presentational, no game logic here)
   --------------------------------------------------------------------- */

// Safely plays a sound effect; no-ops quietly if no audio file has been
// provided (see the <audio> placeholder comments in index.html).
function playSound(audioEl){
  if(!audioEl || isMuted) return;
  if(!audioEl.getAttribute('src')) return; // no sound file supplied yet
  audioEl.currentTime = 0;
  audioEl.play().catch(()=>{ /* autoplay restrictions, ignore */ });
}

// Updates the "Your Choice" / "Computer Choice" preview panel.
function updateFaceOff(userChoice, compChoice){
  if(userChoice && imageForChoice[userChoice]){
    playerChoiceImg.src = imageForChoice[userChoice];
    playerChoiceImg.alt = userChoice;
    playerChoiceImg.hidden = false;
    playerPlaceholder.hidden = true;
  }
  if(compChoice && imageForChoice[compChoice]){
    compChoiceImg.src = imageForChoice[compChoice];
    compChoiceImg.alt = compChoice;
    compChoiceImg.hidden = false;
    compPlaceholder.hidden = true;
  }
}

// Briefly highlights a choice button (player's pick, or the computer's
// generated pick) so the round feels alive.
function highlightChoice(id){
  const el = document.querySelector(`.choice#${id}`);
  if(!el) return;
  el.classList.remove('is-selected');
  // restart the animation even if the same choice is picked twice in a row
  void el.offsetWidth;
  el.classList.add('is-selected');
  setTimeout(()=> el.classList.remove('is-selected'), 600);
}

// Pulses a score card when its value changes.
function pulseScoreCard(card){
  if(!card) return;
  card.classList.remove('is-scoring');
  void card.offsetWidth;
  card.classList.add('is-scoring');
  setTimeout(()=> card.classList.remove('is-scoring'), 500);
}

// Advances and displays the round counter. Called once per completed round.
function advanceRound(){
  round++;
  roundCounterEl.textContent = `Round ${round}`;
}

/* ---------------------------------------------------------------------
   ORIGINAL GAME LOGIC (unchanged) — with additive UI hooks marked "NEW"
   --------------------------------------------------------------------- */
const genCompChoice = ()=>{
    const option = ['rock','paper','scissors'];
    const randomIdx = Math.floor(Math.random()*3);
    return option[randomIdx]

}
const showUserWin = (userwin,UserChoice,compChoice)=>{
    if(userwin){
        Msg.innerText = ` You Win ! ${UserChoice} Beats ${compChoice}`;
        US++;
        UserScore.innerText = US;
        Msg.style.backgroundColor='green';
        // NEW: visual/audio polish for a win, does not affect the score above
        Msg.classList.remove('state-lose','state-draw');
        Msg.classList.add('state-win');
        pulseScoreCard(playerScoreCard);
        playSound(soundWin);
    }
    else{
        Msg.innerText = ` You loss ${compChoice} beats ${UserChoice}`;
        CS++;
        CompScore.innerText = CS;
        Msg.style.backgroundColor='red';
        // NEW: visual/audio polish for a loss, does not affect the score above
        Msg.classList.remove('state-win','state-draw');
        Msg.classList.add('state-lose');
        pulseScoreCard(compScoreCard);
        playSound(soundLose);
    }
    // NEW: shared post-round bookkeeping (round counter only)
    advanceRound();

}
const DrawGame = ()=>{
    Msg.innerText = ' Game war draw ';
    Msg.style.backgroundColor='gray';
    // NEW: visual/audio polish for a draw
    Msg.classList.remove('state-win','state-lose');
    Msg.classList.add('state-draw');
    playSound(soundDraw);
    advanceRound();
}
const PlayGame = (UserChoice)=>{
    const compChoice = genCompChoice();
    // NEW: show both picks in the face-off preview and highlight the computer's card
    updateFaceOff(UserChoice, compChoice);
    highlightChoice(compChoice);
    if(UserChoice === compChoice){
        DrawGame();
    }else{
        let userwin=true;
        if(UserChoice === 'rock'){
            userwin = compChoice === 'paper' ? false : true;
        }
        else if(UserChoice === 'paper'){
            userwin = compChoice === 'scissors' ? false : true;
        }else{
            userwin = compChoice === 'rock' ? false : true;
        }
        showUserWin(userwin,UserChoice,compChoice);
    }
}
choices.forEach((choice)=>{
    choice.addEventListener('click',()=>{
        const UserChoice = choice.getAttribute("id");
        // NEW: click feedback before resolving the round
        highlightChoice(UserChoice);
        playSound(soundClick);
        PlayGame(UserChoice);
    })
})

/* ---------------------------------------------------------------------
   NEW: Reset Game
   Returns scores, round counter, message, and both choice previews back
   to their starting state. Does not touch how a round is calculated.
   --------------------------------------------------------------------- */
function resetGame(){
  US = 0;
  CS = 0;
  UserScore.innerText = US;
  CompScore.innerText = CS;

  round = 1;
  roundCounterEl.textContent = `Round ${round}`;

  Msg.innerText = 'Play your move';
  Msg.style.backgroundColor = '';
  Msg.classList.remove('state-win','state-lose','state-draw');

  playerChoiceImg.hidden = true;
  playerChoiceImg.src = '';
  playerPlaceholder.hidden = false;

  compChoiceImg.hidden = true;
  compChoiceImg.src = '';
  compPlaceholder.hidden = false;
}

if(resetBtn){
  resetBtn.addEventListener('click', ()=>{
    resetBtn.classList.remove('is-rippling');
    void resetBtn.offsetWidth;
    resetBtn.classList.add('is-rippling');
    resetGame();
  });
}

/* ---------------------------------------------------------------------
   NEW: Theme toggle (dark / light), remembered via localStorage
   --------------------------------------------------------------------- */
function applyTheme(theme){
  if(theme === 'light'){
    document.documentElement.setAttribute('data-theme','light');
    themeToggleBtn.setAttribute('aria-pressed','true');
  }else{
    document.documentElement.removeAttribute('data-theme');
    themeToggleBtn.setAttribute('aria-pressed','false');
  }
}

(function initTheme(){
  const saved = localStorage.getItem('rps-theme');
  if(saved) applyTheme(saved);
})();

if(themeToggleBtn){
  themeToggleBtn.addEventListener('click', ()=>{
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const next = isLight ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem('rps-theme', next);
  });
}

/* ---------------------------------------------------------------------
   NEW: Sound mute / unmute toggle
   --------------------------------------------------------------------- */
if(soundToggleBtn){
  soundToggleBtn.addEventListener('click', ()=>{
    isMuted = !isMuted;
    soundToggleBtn.classList.toggle('is-muted', isMuted);
    soundToggleBtn.setAttribute('aria-pressed', String(isMuted));
  });
}
