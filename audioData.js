const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

var keepPlaying = false;

var c = document.getElementById("myCanvas");
var ctx = c.getContext("2d");

var audioElement = document.getElementById('audio');
var waveformData = null;
var sampleRate = null;
var duration = null;

async function getEntireMonoWaveform(audioUrl) {
  const response = await fetch(audioUrl);

  if (!response.ok) {
    throw new Error(`Could not load audio file: ${response.status}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

  const waveform = new Float32Array(audioBuffer.length);

  for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
    const channelData = audioBuffer.getChannelData(channel);

    for (let i = 0; i < channelData.length; i++) {
      waveform[i] += channelData[i] / audioBuffer.numberOfChannels;
    }
  }

  return {
    waveform,
    sampleRate: audioBuffer.sampleRate,
    duration: audioBuffer.duration,
    channels: audioBuffer.numberOfChannels
  };
}

getEntireMonoWaveform("Goukisan - Unity Through Sound.mp3")
  .then(audioData => {
    console.log("Full combined waveform:", audioData.waveform);
    waveformData = audioData.waveform; // Store the waveform data for later use
    sampleRate = audioData.sampleRate; // Store the sample rate for later use
    duration = audioData.duration; // Store the duration for later use
    console.log("Number of samples:", audioData.waveform.length);
  })
  .catch(err => {
    console.error("Extraction failed:", err);
  });


function trackCurrentTime() {
    const currentTime = audioElement?.currentTime || 0;
    const currentFrame = sampleRate ? Math.floor(currentTime * sampleRate) : 0;
    const currentAmplitude = waveformData && waveformData[currentFrame] != null ? waveformData[currentFrame] : 0;
    //console.log("Current Time:", currentTime);
    //console.log("Current Frame:", currentFrame);
    //console.log("Current Amplitude:", 100 * currentAmplitude);
    return currentAmplitude;
}

function drawLine(amplitude) {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.beginPath();
    ctx.moveTo(0, c.height / 2);
    ctx.lineTo(c.width, c.height / 2 + amplitude * c.height / 2);
    ctx.stroke();
}



var circleObjectPositions = [];
var circleObjectColors = [];
var circleObjectColorVelocities = [];
var circleObjectSizes = [];

//create 100 circle objects with random positions, colors, sizes, and initial color velocities
for (let i = 0; i < 100; i++) {
    circleObjectPositions.push({x: Math.random() * c.width, y: Math.random() * c.height});
    circleObjectSizes.push(Math.random() * 200 + 5);
    circleObjectColors.push({r: Math.random() * 255, g: Math.random() * 255, b: Math.random() * 255});
    circleObjectColorVelocities.push({r: (Math.random() - 0.5) * 0.1, g: (Math.random() - 0.5) * 0.1, b: (Math.random() - 0.5) * 0.1});
}

var colorBackgroundVelocity = {r: (Math.random() - 0.5) * 0.1, g: (Math.random() - 0.5) * 0.1, b: (Math.random() - 0.5) * 0.1}; 

function displayBackgroundgradientColors() {
    // Update background color based on velocity
    var r = Math.floor((Math.sin(Date.now() * 0.001) + 1) / 2 * 255);
    var g = Math.floor((Math.sin(Date.now() * 0.001 + 2) + 1) / 2 * 255);
    var b = Math.floor((Math.sin(Date.now() * 0.001 + 4) + 1) / 2 * 255);
    // now create a moving gradient background based on these colors
    var gradient = ctx.createLinearGradient(0, 0, c.width, c.height);
    gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
    gradient.addColorStop(1, `rgba(${255 - r}, ${255 - g}, ${255 - b}, 1)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, c.width, c.height);
}

function moveAndChangeCircles(amplitude) {

    //ctx.clearRect(0, 0, c.width, c.height);
    displayBackgroundgradientColors();

    for (let i = 0; i < circleObjectPositions.length; i++) {

      // Move circles based on amplitude
      circleObjectPositions[i].x += (Math.random() - 0.5) * amplitude * 500;
      circleObjectPositions[i].y += (Math.random() - 0.5) * amplitude * 500;

      // Keep circles within canvas bounds
      circleObjectPositions[i].x = Math.max(0, Math.min(c.width, circleObjectPositions[i].x));
      circleObjectPositions[i].y = Math.max(0, Math.min(c.height, circleObjectPositions[i].y)); 

      // Change color velocities based on amplitude
      circleObjectColorVelocities[i].r += (Math.random() - 0.5) * amplitude;
      circleObjectColorVelocities[i].g += (Math.random() - 0.5) * amplitude;
      circleObjectColorVelocities[i].b += (Math.random() - 0.5) * amplitude;

      // Keep color velocities within -5 to 5
      var limit = 50;
      circleObjectColorVelocities[i].r = Math.max(-limit, Math.min(limit, circleObjectColorVelocities[i].r));
      circleObjectColorVelocities[i].g = Math.max(-limit, Math.min(limit, circleObjectColorVelocities[i].g));
      circleObjectColorVelocities[i].b = Math.max(-limit, Math.min(limit, circleObjectColorVelocities[i].b));

      // Update color values based on velocities
      circleObjectColors[i].r += circleObjectColorVelocities[i].r * amplitude * 100;
      circleObjectColors[i].g += circleObjectColorVelocities[i].g * amplitude * 100;
      circleObjectColors[i].b += circleObjectColorVelocities[i].b * amplitude * 100;

      // Keep color values within 0-255
      circleObjectColors[i].r = Math.max(0, Math.min(255, circleObjectColors[i].r));
      circleObjectColors[i].g = Math.max(0, Math.min(255, circleObjectColors[i].g));
      circleObjectColors[i].b = Math.max(0, Math.min(255, circleObjectColors[i].b));  


      // Draw circles, except give them a colorful gradient based on their color values
      let gradient = ctx.createRadialGradient(circleObjectPositions[i].x, circleObjectPositions[i].y, 0, circleObjectPositions[i].x, circleObjectPositions[i].y, circleObjectSizes[i]);
      gradient.addColorStop(0, `rgba(${circleObjectColors[i].r}, ${circleObjectColors[i].g}, ${circleObjectColors[i].b}, 1)`);
      gradient.addColorStop(1, `rgba(${circleObjectColors[i].r}, ${circleObjectColors[i].g}, ${circleObjectColors[i].b}, 0)`);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(circleObjectPositions[i].x, circleObjectPositions[i].y, circleObjectSizes[i], 0, 2 * Math.PI);
      ctx.fill();
    }
}

function animate(timestamp) {
  // Only run animation while audio is playing
  if (!keepPlaying) {
    return;
  }

  const amplitude = trackCurrentTime();
  moveAndChangeCircles(amplitude);
  // Request the next frame
  requestAnimationFrame(animate);
}

// we will add a function that will allow audio to be changed by the user, and when the audio is changed, it will update the waveformData, sampleRate, and duration variables accordingly, and then restart the animation with the new audio data.

function handleAudioFileChange(event) {
    const file = event.target.files && event.target.files[0];
    if (file) {
        changeAudio(file);
    }
}

function changeAudio(newAudioSource) {
    if (!newAudioSource) {
        return;
    }

    const sourceElement = audioElement.querySelector('source');
    let audioSourceUrl = null;

    if (newAudioSource instanceof File) {
        audioSourceUrl = URL.createObjectURL(newAudioSource);
    } else {
        audioSourceUrl = newAudioSource;
    }

    if (sourceElement) {
        sourceElement.src = audioSourceUrl;
        audioElement.load();
    }

    if (newAudioSource instanceof File) {
        newAudioSource.arrayBuffer()
            .then(arrayBuffer => audioCtx.decodeAudioData(arrayBuffer))
            .then(audioBuffer => {
                const waveform = new Float32Array(audioBuffer.length);
                for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
                    const channelData = audioBuffer.getChannelData(channel);
                    for (let i = 0; i < channelData.length; i++) {
                        waveform[i] += channelData[i] / audioBuffer.numberOfChannels;
                    }
                }

                waveformData = waveform;
                sampleRate = audioBuffer.sampleRate;
                duration = audioBuffer.duration;
                console.log("Full combined waveform:", waveformData);
                console.log("Number of samples:", waveformData.length);
                requestAnimationFrame(animate);
            })
            .catch(err => {
                console.error("Extraction failed:", err);
            });
    } else {
        getEntireMonoWaveform(audioSourceUrl)
            .then(audioData => {
                console.log("Full combined waveform:", audioData.waveform);
                waveformData = audioData.waveform;
                sampleRate = audioData.sampleRate;
                duration = audioData.duration;
                console.log("Number of samples:", audioData.waveform.length);
                requestAnimationFrame(animate);
            })
            .catch(err => {
                console.error("Extraction failed:", err);
            });
    }
}

function setShouldPlay() {
    keepPlaying = !audioElement.paused;
    if (keepPlaying) {
        requestAnimationFrame(animate);
    }
}

// Start the animation
requestAnimationFrame(animate);

audioElement.addEventListener("play", setShouldPlay);
audioElement.addEventListener("pause", setShouldPlay);