/* Page behavior from the original landing page.
   Runs after React inserts the markup. */
export function bootLanding() {
  if (document.documentElement.dataset.luisoBooted === "1") return;
  document.documentElement.dataset.luisoBooted = "1";

(function () {
        /* The electricity starts from the "Luiso" name and spreads
           through the whole network of lines like a current. The
           arrival time of every line pixel is worked out from the
           logo artwork itself — distance travelled along the lines
           from the name, through the leaf and stem, splitting at
           every junction into the branches, leaves, globe lines,
           roots and apple outline — so each line gets its own ray
           and lights up in the colour it belongs to as the current
           reaches it: green leaves, warm gold trunk and branches,
           ocean blue globe, brown roots, red apple. The bright ray
           heads are the moving frontier of that spread, inside the
           lines themselves. Once the current hits the bottom, the
           whole logo lights up white bright, then settles down to
           normal white and rests, as agreed. The spread takes the
           same smooth 6 seconds. */
        var GREEN = [46, 204, 113];
        var GOLD = [232, 184, 75];
        var BROWN = [201, 138, 75];
        var WHITE = [255, 255, 255];

        /* Where the current enters the network, in percent of the
           logo's width, with the delay before it gets there. The
           name lights first, then the stem, then the trunk
           junctions the branches split from. The Africa contour
           gets its own entry points, timed with the globe lines
           around it, so it lights blue with the rest of the globe
           instead of waiting on the long way round its outline. */
        var SOURCES = [
          [58, 11, 0], [55, 17, 8], [48, 22, 12], [62, 19, 25],
          [69.5, 17, 40], [72, 18, 50], [78, 17, 65],
          [40, 25, 45], [45, 24, 55],
          [38, 32, 70], [42, 32, 70], [38, 38, 90], [42, 38, 90],
          [38, 44, 110], [42, 44, 110], [38, 50, 130], [42, 50, 130],
          [38, 56, 150], [42, 56, 150], [39, 60, 165], [41, 60, 165],
          [63, 49, 240], [61, 57, 265], [72, 57, 280]
        ];

        /* The soft light outside the lines: it ignites at the name,
           then follows the deepest current down the trunk to the
           bottom. [progress, x%, y%, colour] */
        var GLOW_PATH = [
          [0, 62, 17, GREEN], [0.12, 40, 27, GREEN],
          [0.3, 40, 44, GOLD], [0.45, 40, 60, GOLD],
          [0.75, 40, 78, BROWN], [1, 40, 92, WHITE]
        ];

        var stage = document.getElementById('logo-stage');
        var base = document.getElementById('logo-base');
        var color = document.getElementById('logo-color');
        var electric = document.getElementById('logo-electric');
        var glow = document.getElementById('logo-glow');
        var dot = document.getElementById('logo-light');

        if (stage && base && color && electric && glow && dot &&
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          var FLASH_IN = 420;
          var FLASH_HOLD = 620;
          var SETTLE_DOWN = 1500;
          /* The spread through the network takes 6 seconds. */
          var TRAVEL = 6000;
          var SIZE = 800;
          var ease = function (t) { return t * t * (3 - 2 * t); };
          var start = null;

          var colorCtx = color.getContext('2d');
          var mask = document.createElement('canvas');
          mask.width = SIZE;
          mask.height = SIZE;
          var maskCtx = mask.getContext('2d');
          maskCtx.fillStyle = '#ffffff';

          var electricCtx = electric.getContext('2d');
          var electricData = electricCtx.createImageData(
            electric.width, electric.height
          );

          var network = null;

          /* Work out when the current reaches every line pixel:
             shortest distance along the artwork's own lines from
             the sources in the name. Lines below the trunk get a
             growing extra delay so the roots and the bottom of the
             apple are the last to light. */
          var buildNetwork = function (img) {
            var work = document.createElement('canvas');
            work.width = SIZE;
            work.height = SIZE;
            var workCtx = work.getContext('2d');
            workCtx.drawImage(img, 0, 0, SIZE, SIZE);
            var pixels = workCtx.getImageData(0, 0, SIZE, SIZE).data;

            var alphaPixels = [];
            for (var i = 0; i < SIZE * SIZE; i += 1) {
              if (pixels[i * 4 + 3] > 40) alphaPixels.push(i);
            }
            if (!alphaPixels.length) return null;

            var dist = new Int32Array(SIZE * SIZE);
            dist.fill(-1);

            var heapNode = [];
            var heapDist = [];
            var heapPush = function (node, d) {
              heapNode.push(node);
              heapDist.push(d);
              var child = heapNode.length - 1;
              while (child > 0) {
                var parent = (child - 1) >> 1;
                if (heapDist[parent] <= heapDist[child]) break;
                var tn = heapNode[parent];
                heapNode[parent] = heapNode[child];
                heapNode[child] = tn;
                var td = heapDist[parent];
                heapDist[parent] = heapDist[child];
                heapDist[child] = td;
                child = parent;
              }
            };
            var heapPop = function () {
              var topNode = heapNode[0];
              var topDist = heapDist[0];
              var lastNode = heapNode.pop();
              var lastDist = heapDist.pop();
              if (heapNode.length) {
                heapNode[0] = lastNode;
                heapDist[0] = lastDist;
                var parent = 0;
                for (;;) {
                  var left = parent * 2 + 1;
                  var right = left + 1;
                  var smallest = parent;
                  if (left < heapNode.length &&
                      heapDist[left] < heapDist[smallest]) smallest = left;
                  if (right < heapNode.length &&
                      heapDist[right] < heapDist[smallest]) smallest = right;
                  if (smallest === parent) break;
                  var tn = heapNode[parent];
                  heapNode[parent] = heapNode[smallest];
                  heapNode[smallest] = tn;
                  var td = heapDist[parent];
                  heapDist[parent] = heapDist[smallest];
                  heapDist[smallest] = td;
                  parent = smallest;
                }
              }
              return [topNode, topDist];
            };

            SOURCES.forEach(function (source) {
              var tx = source[0] * 8;
              var ty = source[1] * 8;
              var best = -1;
              var bestD = Infinity;
              for (var k = 0; k < alphaPixels.length; k += 1) {
                var idx = alphaPixels[k];
                var dx = (idx % SIZE) - tx;
                var dy = Math.floor(idx / SIZE) - ty;
                var dd = dx * dx + dy * dy;
                if (dd < bestD) { bestD = dd; best = idx; }
              }
              var delay = Math.round(source[2] * 4);
              if (best >= 0 && (dist[best] < 0 || delay < dist[best])) {
                dist[best] = delay;
                heapPush(best, delay);
              }
            });

            while (heapNode.length) {
              var popped = heapPop();
              var node = popped[0];
              var d = popped[1];
              if (d !== dist[node]) continue;
              var x = node % SIZE;
              var y = Math.floor(node / SIZE);
              for (var oy = -1; oy <= 1; oy += 1) {
                for (var ox = -1; ox <= 1; ox += 1) {
                  if (!ox && !oy) continue;
                  var nx = x + ox;
                  var ny = y + oy;
                  if (nx < 0 || ny < 0 || nx >= SIZE || ny >= SIZE) continue;
                  var ni = ny * SIZE + nx;
                  if (pixels[ni * 4 + 3] <= 40) continue;
                  var nd = d + ((ox && oy) ? 3 : 2);
                  if (dist[ni] < 0 || nd < dist[ni]) {
                    dist[ni] = nd;
                    heapPush(ni, nd);
                  }
                }
              }
            }

            var maxDist = 0;
            alphaPixels.forEach(function (idx) {
              if (dist[idx] > maxDist) maxDist = dist[idx];
            });
            /* A few specks of line art touch nothing else; light
               them when the spread reaches their height. */
            alphaPixels.forEach(function (idx) {
              var y = Math.floor(idx / SIZE);
              if (dist[idx] < 0) {
                dist[idx] = Math.round(maxDist * (0.22 + 0.68 * (y / SIZE)));
              } else if (y > 464) {
                dist[idx] += Math.round((y - 464) * 1.1);
              }
              if (dist[idx] > maxDist) maxDist = dist[idx];
            });

            alphaPixels.sort(function (a, b) { return dist[a] - dist[b]; });
            return {
              pixels: pixels,
              order: alphaPixels,
              dist: dist,
              maxDist: maxDist,
              revealed: 0,
              frontierStart: 0,
              prevFrontierStart: 0,
              prevFrontierEnd: 0
            };
          };

          var drawColor = function (img) {
            colorCtx.globalCompositeOperation = 'source-over';
            colorCtx.clearRect(0, 0, SIZE, SIZE);
            colorCtx.drawImage(img, 0, 0, SIZE, SIZE);
            colorCtx.globalCompositeOperation = 'destination-in';
            colorCtx.drawImage(mask, 0, 0);
            colorCtx.globalCompositeOperation = 'source-over';
          };

          /* Reveal every line the current has reached, and paint
             the bright ray heads on the lines it is travelling
             through right now — white-hot where it has just
             arrived, cooling behind it. The colour stays lit
             behind the rays until the white flash. */
          var RAY_BAND = 64;
          var drawSpread = function (img, threshold) {
            var order = network.order;
            var dist = network.dist;
            while (network.revealed < order.length &&
                   dist[order[network.revealed]] <= threshold) {
              var idx = order[network.revealed];
              maskCtx.fillRect(idx % SIZE, Math.floor(idx / SIZE), 1, 1);
              network.revealed += 1;
            }
            drawColor(img);

            var data = electricData.data;
            var clearPixel = function (pixelIndex) {
              var ex = (pixelIndex % SIZE) >> 1;
              var ey = Math.floor(pixelIndex / SIZE) >> 1;
              data[(ey * electric.width + ex) * 4 + 3] = 0;
            };
            for (var c = network.prevFrontierStart;
                 c < network.prevFrontierEnd; c += 1) {
              clearPixel(order[c]);
            }
            while (network.frontierStart < network.revealed &&
                   dist[order[network.frontierStart]] <= threshold - RAY_BAND) {
              network.frontierStart += 1;
            }
            for (var f = network.frontierStart; f < network.revealed; f += 1) {
              var pIdx = order[f];
              var fresh = 1 - (threshold - dist[pIdx]) / RAY_BAND;
              if (fresh < 0) fresh = 0;
              var ex2 = (pIdx % SIZE) >> 1;
              var ey2 = Math.floor(pIdx / SIZE) >> 1;
              var o = (ey2 * electric.width + ex2) * 4;
              var src = pIdx * 4;
              data[o] = Math.round(
                network.pixels[src] + (255 - network.pixels[src]) * 0.82
              );
              data[o + 1] = Math.round(
                network.pixels[src + 1] + (255 - network.pixels[src + 1]) * 0.82
              );
              data[o + 2] = Math.round(
                network.pixels[src + 2] + (255 - network.pixels[src + 2]) * 0.82
              );
              data[o + 3] = Math.round(255 * fresh * fresh);
            }
            network.prevFrontierStart = network.frontierStart;
            network.prevFrontierEnd = network.revealed;
            electricCtx.putImageData(electricData, 0, 0);
          };

          var glowAt = function (progress) {
            for (var i = 1; i < GLOW_PATH.length; i += 1) {
              if (progress <= GLOW_PATH[i][0]) {
                var from = GLOW_PATH[i - 1];
                var to = GLOW_PATH[i];
                var k = (progress - from[0]) / (to[0] - from[0]);
                return [
                  from[1] + (to[1] - from[1]) * k,
                  from[2] + (to[2] - from[2]) * k,
                  [
                    Math.round(from[3][0] + (to[3][0] - from[3][0]) * k),
                    Math.round(from[3][1] + (to[3][1] - from[3][1]) * k),
                    Math.round(from[3][2] + (to[3][2] - from[3][2]) * k)
                  ]
                ];
              }
            }
            var last = GLOW_PATH[GLOW_PATH.length - 1];
            return [last[1], last[2], last[3]];
          };

          var colorImg = new Image();
          colorImg.onload = function () {
            try {
              network = buildNetwork(colorImg);
            } catch (err) {
              network = null;
            }
            if (!network) return;
            var frame = function (now) {
              if (start === null) start = now;
              var t = now - start;

              if (t < TRAVEL) {
                /* The current spreads from the name through every
                   line at a steady pace, each ray lighting its
                   line in its own colour as it arrives. */
                var progress = t / TRAVEL;
                drawSpread(colorImg, progress * network.maxDist);
                var fadeIn = Math.min(1, t / 450);
                base.style.opacity = String(1 - 0.66 * fadeIn);
                color.style.opacity = String(fadeIn);
                electric.style.opacity = String(fadeIn);
                glow.style.opacity = '0';
                var spot = glowAt(progress);
                var rgb = spot[2].join(',');
                dot.style.left = spot[0] + '%';
                dot.style.top = spot[1] + '%';
                dot.style.opacity = String(0.85 * fadeIn);
                dot.style.transform = 'translate(-50%, -50%)';
                dot.style.background = 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(' + rgb + ',0.75) 12%, rgba(' + rgb + ',0.32) 34%, rgba(' + rgb + ',0) 70%)';
              } else if (t < TRAVEL + FLASH_IN) {
                /* The current has hit the bottom: the whole logo
                   lights up white bright. */
                drawSpread(colorImg, network.maxDist);
                var flashK = ease((t - TRAVEL) / FLASH_IN);
                base.style.opacity = String(0.34 + 0.66 * flashK);
                color.style.opacity = String(1 - flashK);
                electric.style.opacity = String(1 - flashK);
                glow.style.opacity = String(flashK);
                dot.style.opacity = String(0.85 * (1 - flashK));
              } else if (t < TRAVEL + FLASH_IN + FLASH_HOLD) {
                base.style.opacity = '1';
                color.style.opacity = '0';
                electric.style.opacity = '0';
                glow.style.opacity = '1';
                dot.style.opacity = '0';
              } else if (t < TRAVEL + FLASH_IN + FLASH_HOLD + SETTLE_DOWN) {
                /* Then the brightness comes down to normal white. */
                var settleK = ease(
                  (t - TRAVEL - FLASH_IN - FLASH_HOLD) / SETTLE_DOWN
                );
                base.style.opacity = '1';
                color.style.opacity = '0';
                electric.style.opacity = '0';
                glow.style.opacity = String(1 - settleK);
                dot.style.opacity = '0';
              } else {
                /* Normal white, at rest. No colour, no glow, no restart. */
                base.style.opacity = '1';
                color.style.opacity = '0';
                electric.style.opacity = '0';
                glow.style.opacity = '0';
                dot.style.opacity = '0';
                return;
              }
              requestAnimationFrame(frame);
            };
            requestAnimationFrame(frame);
          };
          colorImg.src = 'data:image/png;base64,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';
        }

        var form = document.getElementById('waitlist-form');
        var input = document.getElementById('waitlist-email');
        var note = document.getElementById('waitlist-note');        if(false) /* duplicate waitlist handler disabled; landingExtras is canonical */
        form.addEventListener('submit', function (event) {
          event.preventDefault();
          var value = input.value.trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            note.textContent = 'Please enter a valid email address.';
            input.focus();
            return;
          }
          var button = form.querySelector('button[type="submit"]');    if (button) button.disabled = true;    note.textContent = 'Joining the waitlist...';    fetch('https://mdwirmjgwa.execute-api.us-east-1.amazonaws.com/waitlist', {      method: 'POST',      headers: {'Content-Type': 'application/json'},      body: JSON.stringify({email: value, interest: 'waitlist'})    }).then(function (response) {      if (!response.ok) throw new Error('waitlist failed');      return response.json();    }).then(function () {      note.innerHTML = 'Thank you — the waitlist opens at launch. Follow <strong>@luiso.ai</strong> to know the moment we\u2019re live.';      input.value = '';    }).catch(function () {      note.textContent = 'We could not save your email. Please try again.';    }).then(function () {      if (button) button.disabled = false;    });
        });

        var guide = document.getElementById('guide');
        document.getElementById('guide-open').addEventListener('click', function () {
          guide.showModal();
        });
        document.getElementById('guide-close').addEventListener('click', function () {
          guide.close();
        });
        guide.addEventListener('click', function (event) {
          if (event.target === guide) guide.close();
        });

        var edenDialog = document.getElementById('eden-dialog');
        var edenCode = document.getElementById('eden-code');
        var edenNote = document.getElementById('eden-note');
        document.getElementById('eden-open').addEventListener('click', function () {
          edenNote.textContent = '';
          edenDialog.showModal();
        });
        document.getElementById('eden-code-form').addEventListener('submit', function (event) {
          event.preventDefault();
          if (!edenCode.value.trim()) {
            edenNote.textContent = 'Please enter your referral code.';
            edenCode.focus();
            return;
          }
          edenNote.textContent = 'Eden member access opens at launch \u2014 your code will be checked then. Please keep it safe.';
        });
        document.getElementById('eden-login').addEventListener('click', function () {
          edenNote.textContent = 'Eden member access opens at launch \u2014 you\u2019ll be able to log in then.';
        });
        document.getElementById('eden-close').addEventListener('click', function () {
          edenDialog.close();
        });
        edenDialog.addEventListener('click', function (event) {
          if (event.target === edenDialog) edenDialog.close();
        });

        /* Photo slider: stay, yacht, car, reserve, chef, anything, wellness. Advances
           on its own every 5 seconds and pauses while a visitor
           hovers, touches, or tabs into it. */
        var slider = document.getElementById('slider');
        var sliderFrame = document.getElementById('slider-frame');
        var sliderTrack = document.getElementById('slider-track');
        var sliderCount = document.getElementById('slider-count');
        var sliderDots = document.getElementById('slider-dots');
        var slides = sliderTrack.children;
        var slideCount = slides.length;
        var slideIndex = 0;
        var sliderTimer = null;
        var sliderPaused = false;
        var wrapTimer = null;
        var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var desktopSlider = window.matchMedia('(min-width: 1025px)');
        var slideNames = ['Stay', 'Yacht', 'Car', 'Reserve', 'Chef', 'Anything', 'Wellness'];
        var dots = [];

        /* On desktop three slides show at once, so clones of the
           first three follow the last slide: stepping past the end
           (or before the start) wraps around with no blank space.
           The clones are hidden in the single-slide layout. */
        for (var c = 0; c < 3; c += 1) {
          var clone = slides[c].cloneNode(true);
          clone.className += ' slide-clone';
          clone.setAttribute('aria-hidden', 'true');
          clone.removeAttribute('aria-roledescription');
          clone.removeAttribute('aria-label');
          clone.querySelector('img').alt = '';
          sliderTrack.appendChild(clone);
        }

        for (var d = 0; d < slideCount; d += 1) {
          var dotButton = document.createElement('button');
          dotButton.type = 'button';
          dotButton.className = 'slider-dot';
          dotButton.setAttribute('aria-label', 'Show photo ' + (d + 1) + ': ' + slideNames[d]);
          (function (target) {
            dotButton.addEventListener('click', function () {
              showSlide(target);
              restartSlider();
            });
          })(d);
          sliderDots.appendChild(dotButton);
          dots.push(dotButton);
        }

        function pad(n) { return (n < 10 ? '0' : '') + n; }

        /* One step is one slide: the full frame in the single-slide
           layout, one of the three smaller pictures (plus the gap
           between them) on desktop. */
        function positionTrack(displayIndex, animate) {
          var step = slides[0].offsetWidth + (desktopSlider.matches ? 14 : 0);
          if (!animate) sliderTrack.style.transition = 'none';
          sliderTrack.style.transform = 'translateX(-' + displayIndex * step + 'px)';
          if (!animate) {
            void sliderTrack.offsetWidth;
            sliderTrack.style.transition = '';
          }
        }

        function updateSliderMeta() {
          sliderCount.textContent = pad(slideIndex + 1) + ' / ' + pad(slideCount);
          for (var i = 0; i < dots.length; i += 1) {
            if (i === slideIndex) dots[i].setAttribute('aria-current', 'true');
            else dots[i].removeAttribute('aria-current');
          }
        }

        /* If a wrap onto the clones is still animating, land on the
           real first slide first so the next step starts clean. */
        function settleWrap() {
          if (wrapTimer !== null) {
            window.clearTimeout(wrapTimer);
            wrapTimer = null;
            positionTrack(slideIndex, false);
          }
        }

        function showSlide(next) {
          settleWrap();
          if (desktopSlider.matches && !reduceMotion && next === slideCount) {
            /* Past the last picture: glide onto the clones of the
               first slides, then snap back to the real start. */
            slideIndex = 0;
            positionTrack(slideCount, true);
            wrapTimer = window.setTimeout(function () {
              wrapTimer = null;
              positionTrack(0, false);
            }, 720);
          } else if (desktopSlider.matches && !reduceMotion && next === -1) {
            /* Before the first picture: jump to the clones, which
               look identical, then glide back to the last slide. */
            positionTrack(slideCount, false);
            slideIndex = slideCount - 1;
            positionTrack(slideIndex, true);
          } else {
            slideIndex = (next + slideCount) % slideCount;
            positionTrack(slideIndex, true);
          }
          updateSliderMeta();
        }

        /* The step is measured in pixels, so re-place the track
           when the frame changes size or crosses the breakpoint. */
        window.addEventListener('resize', function () {
          settleWrap();
          positionTrack(slideIndex, false);
        });

        function stopSlider() {
          if (sliderTimer !== null) {
            window.clearInterval(sliderTimer);
            sliderTimer = null;
          }
        }

        function startSlider() {
          stopSlider();
          if (reduceMotion || sliderPaused || document.hidden) return;
          sliderTimer = window.setInterval(function () {
            showSlide(slideIndex + 1);
          }, 5000);
        }

        function restartSlider() {
          if (!sliderPaused) startSlider();
        }

        function pauseSlider() {
          sliderPaused = true;
          stopSlider();
        }

        function resumeSlider() {
          sliderPaused = false;
          startSlider();
        }

        document.getElementById('slider-prev').addEventListener('click', function () {
          showSlide(slideIndex - 1);
          restartSlider();
        });
        document.getElementById('slider-next').addEventListener('click', function () {
          showSlide(slideIndex + 1);
          restartSlider();
        });

        slider.addEventListener('mouseenter', pauseSlider);
        slider.addEventListener('mouseleave', resumeSlider);
        slider.addEventListener('focusin', pauseSlider);
        slider.addEventListener('focusout', function (event) {
          if (!slider.contains(event.relatedTarget)) resumeSlider();
        });
        document.addEventListener('visibilitychange', function () {
          if (document.hidden) stopSlider();
          else startSlider();
        });

        var touchStartX = null;
        sliderFrame.addEventListener('touchstart', function (event) {
          touchStartX = event.changedTouches[0].clientX;
          pauseSlider();
        }, { passive: true });
        sliderFrame.addEventListener('touchend', function (event) {
          if (touchStartX !== null) {
            var swipe = event.changedTouches[0].clientX - touchStartX;
            if (Math.abs(swipe) > 40) showSlide(slideIndex + (swipe < 0 ? 1 : -1));
            touchStartX = null;
          }
          resumeSlider();
        }, { passive: true });
        sliderFrame.addEventListener('touchcancel', function () {
          touchStartX = null;
          resumeSlider();
        }, { passive: true });

        showSlide(0);
        startSlider();
      })();

(function () {
        /* Ask Luiso: a guide, and — from the Apply buttons — the
           waitlist intake interview for hosts and helpers, with a
           brain. Travelers join the waitlist by email; hosts and
           helpers join through this interview, with a full
           profile. The guide answers from the facts on this page
           and nothing else. The interview understands free-text
           answers, remembers them, and asks only what is still
           missing. */
        var openButton = document.getElementById('chat-open');
        var panel = document.getElementById('chat-panel');
        var closeButton = document.getElementById('chat-close');
        var messages = document.getElementById('chat-messages');
        var form = document.getElementById('chat-form');
        var input = document.getElementById('chat-input');
        var chips = panel.querySelectorAll('.chat-chip');
        var chipsBar = panel.querySelector('.chat-chips');
        var application = null;
        /* Phone + code login gates the interview: one application
           per phone number. This registry lives only in memory for
           this page session — the guided demo sends no real code
           and saves nothing, so a reload starts fresh. */
        var otpLogin = null;
        var statusRecord = null;
        var applicationsByPhone = {};
        var waitlistSection = document.getElementById('waitlist');
        var waitlistEmail = document.getElementById('waitlist-email');
        var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var greeted = false;

        var WHAT_IS = 'Luiso is an AI-powered curated concierge. Book anything, experience everything. One request, we make it happen. Miami & beyond.';
        var BEHIND = 'Luiso is built on Luis — a host and concierge for over 10 years, from events and nightlife to hospitality, renting cars, boats and stays, handling bookings and exclusive access for people around the world. Beyond online resources, most of what Luiso offers was built in real life, working with the best of each industry — so you get the best service and the best options.';
        var SERVICES = 'You can book stays, cars and yachts, and request services across thirty-two categories:\nOn the water: Captains, Stews & Crew, Yacht Brokerage.\nAt your stay: Housekeeping, Private Chefs, Provisioning, Stay Management, Nanny & Childcare, Pet Care.\nWellness: Gyms, Massage, Yoga Instructor, Personal Trainer, IV Therapy, Beauty & Grooming.\nNight & events: Events, DJs, VIP Hosts, Reservations, Access.\nTravel: Private Aviation, Transportation, Chauffeur on call.\nCapture & property: Photography, Videography, Real Estate.\nAnytime: Last Minute Deals, Late Night Assistance, Concierge, Personal Shopping, Gifts & Flowers, Security.';
        var HOW_IT_WORKS = 'One conversation, everything arranged. A Guest books and requests, a Host provides and manages services and stays, and a Helper picks up gigs in their area and category.\nMost of our providers and helpers are personally known — some for over 10 years — and every new one is verified and approved before joining our network. Luiso always offers what our providers recommend first.';
        var BOOKING = 'You just ask in one conversation — a stay, a car, a yacht, a chef, a table, anything. Luiso finds the best available matches from our providers and shares them with you ready to checkout, with all the details: price, what\u2019s included, dates, and who\u2019s providing it. You pick one and book straight from there — no searching, no back and forth.';
        var JOIN = 'Travelers join the waitlist with an email on this page.\nHosts and helpers apply through this interview \u2014 switch to Hosting or Helping at the top of this page and tap Apply. You log in first with your phone number and a code: one application per phone number, so if you have already applied you will see your profile, with its status at the top, instead of a new form, and you can update your details there. Tell me what you do in your own words and I\u2019ll build your full profile, asking only what I still need to match you well at launch \u2014 including searching for your company address or service area and dropping your actual pin on the map, so I match from the pin, not just typed text. Guests see the area only; your exact pin is shared only after a booking is paid and confirmed.\nEden is different: it is invitation-only. There are no requests — you enter with a referral code, only if you are chosen.';
        var TERMS = 'In short: Luiso connects Guests with trusted providers and helpers, and bookings and payments are arranged through Luiso and its providers.\nThat is only the summary — for the full text, open the Terms & Conditions link in the footer of this page. It is a draft for review, not yet in effect.';
        var CANNOT = 'I can\u2019t do that here — this chat is only a guide. Join the waitlist and Luiso will help you inside the app once you\u2019re in.';
        var FALLBACK = 'I don\u2019t know that one — this chat covers the basics. Ask me what Luiso is, what you can book, how booking works, or tell me you want to host or help and I\u2019ll interview you.';

        var CATEGORIES = [
          'Captains', 'Stews & Crew', 'Yacht Brokerage', 'Housekeeping',
          'Private Chefs', 'Provisioning', 'Stay Management', 'Nanny & Childcare',
          'Pet Care', 'Gyms', 'Massage', 'Yoga Instructor',
          'Personal Trainer', 'IV Therapy', 'Beauty & Grooming', 'Events',
          'DJs', 'VIP Hosts', 'Reservations', 'Access',
          'Security', 'Private Aviation', 'Transportation', 'Chauffeur on call',
          'Photography', 'Videography', 'Real Estate', 'Last Minute Deals',
          'Late Night Assistance', 'Concierge', 'Personal Shopping', 'Gifts & Flowers'
        ];

        /* The same thirty-two, grouped as they are on the page —
           the interview chat presents these to pick from. */
        var CATEGORY_GROUPS = [
          { name: 'On the water', categories: ['Captains', 'Stews & Crew', 'Yacht Brokerage'] },
          { name: 'At your stay', categories: ['Housekeeping', 'Private Chefs', 'Provisioning', 'Stay Management', 'Nanny & Childcare', 'Pet Care'] },
          { name: 'Wellness', categories: ['Gyms', 'Massage', 'Yoga Instructor', 'Personal Trainer', 'IV Therapy', 'Beauty & Grooming'] },
          { name: 'Night & events', categories: ['Events', 'DJs', 'VIP Hosts', 'Reservations', 'Access'] },
          { name: 'Travel', categories: ['Private Aviation', 'Transportation', 'Chauffeur \u00B7 on call'] },
          { name: 'Capture & property', categories: ['Photography', 'Videography', 'Real Estate'] },
          { name: 'Anytime', categories: ['Last Minute Deals', 'Late Night Assistance', 'Concierge', 'Personal Shopping', 'Gifts & Flowers', 'Security'] }
        ];

        function has(text, words) {
          for (var i = 0; i < words.length; i += 1) {
            if (text.indexOf(words[i]) !== -1) return true;
          }
          return false;
        }

        function answer(raw) {
          var text = ' ' + raw.toLowerCase().replace(/[^a-z0-9& ]+/g, ' ').replace(/\s+/g, ' ') + ' ';

          if (/^(hi|hello|hey|hola|good morning|good afternoon|good evening)$/.test(text.trim())) {
            return 'Hello. Ask me what Luiso is, what you can book, or how to join.';
          }
          if (has(text, [' thank', ' thanks', ' gracias'])) {
            return 'Anytime. One conversation, everything arranged.';
          }
          if (has(text, ['terms', 'conditions', 'legal', 'policy', 'rules'])) {
            return TERMS;
          }
          if (has(text, [' eden', 'referral', 'invitation', 'invite code'])) {
            return 'Eden is invitation-only — there are no requests. Only the chosen enter, with a referral code.';
          }
          if (has(text, ['treasure'])) {
            return 'Treasure is where members offer what they won\u2019t use — a ticket, a table, a place on board — so another member can take it. Someone\u2019s trash is another\u2019s treasure.';
          }
          if (has(text, ['who is behind', 'behind luiso', 'story behind',
                         'who started', 'who founded', 'founder',
                         'who created luiso', 'who made luiso', 'who owns luiso',
                         'owner of luiso', 'who runs luiso', 'who is in charge',
                         ' luis ', 'options come from', 'resources come from',
                         'providers come from', 'built in real life',
                         'best of each industry', 'your background'])) {
            return BEHIND;
          }
          if (has(text, ['what is luiso', 'who are you', 'what are you', 'about luiso', 'tell me about'])) {
            return WHAT_IS;
          }
          if (has(text, ['what can i book', 'what can you book', 'what do you do', 'what does luiso do',
                         'services', 'categories', 'what do you offer', 'what can i request',
                         'what can i ask', 'what is available to book'])) {
            return SERVICES;
          }
          if (has(text, ['how does booking work', 'how does booking', 'how do i book', 'how to book',
                         'how does it work', 'how it works',
                         'what happens when i request', 'what happens after i request',
                         'what happens when you request', 'what happens after you request',
                         'how do i request', 'how to request'])) {
            return BOOKING;
          }
          if (has(text, ['join', 'waitlist', 'waiting list', 'sign up', 'sign me up',
                         'signing up', 'signup', 'register', 'registration', 'apply',
                         'enroll', 'enrol', 'get in', 'let me in', 'become a member',
                         'become a host', 'become a helper', 'membership', 'on the list'])) {
            return JOIN;
          }
          if (has(text, [' guest', ' host', ' helper', 'providers first',
                         'personally known', 'verified', ' trust'])) {
            return HOW_IT_WORKS;
          }
          if (has(text, [' when ', 'launch', 'live yet', 'open yet', 'release'])) {
            return 'Luiso is not live yet. Join the waitlist on this page and you\u2019ll be first to know when we open — follow @luiso.ai too.';
          }
          if (has(text, [' where ', 'miami', 'city', 'cities', 'location', 'based'])) {
            return 'Miami & beyond.';
          }
          if (has(text, ['instagram', 'social', 'contact', 'follow'])) {
            return 'You can follow Luiso at @luiso.ai.';
          }
          /* A named service is understood by what it is, not only
             by its exact category name — "a chef", "book tables",
             "someone to clean the villa". */
          var detectedServices = detectCategories(raw);
          if (detectedServices.length) {
            var actionAsked = has(text, ['price', 'cost', 'how much', 'book', 'reserve',
              'rent', 'charter', 'availability', 'available', 'i need', 'i want',
              'looking for', 'tonight', 'tomorrow', 'find me', 'show me']);
            return 'Yes \u2014 ' + detectedServices.join(', ') + ' is part of what you can request through Luiso, alongside stays, cars and yachts.' +
              (actionAsked ? '\nI can\u2019t book or check availability here \u2014 this chat is a guide. Join the waitlist and Luiso will arrange it in one conversation once you\u2019re in.' : '');
          }
          /* Anything that asks Luiso to act — search, price, check
             availability, make an offer, or book — is beyond this
             guide, and it says so plainly. Asking whether a service
             exists is information, and is answered below. */
          if (has(text, ['price', 'cost', 'how much', ' fee ', ' fees ', 'charge', 'discount',
                         'search', 'find me', 'find a', 'show me',
                         'book me', 'reserve me', 'book a', 'book the', 'reserve a',
                         'rent me', 'charter me', 'availability', 'available',
                         'i need', 'i want', 'looking for',
                         'tonight', 'tomorrow', ' buy '])) {
            return CANNOT;
          }
          if (has(text, ['wellness'])) {
            return 'Wellness at Luiso covers Gyms, Massage, Yoga Instructor, Personal Trainer, IV Therapy, and Beauty & Grooming \u2014 part of the thirty-two services you can request, alongside stays, cars and yachts.';
          }
          for (var i = 0; i < CATEGORIES.length; i += 1) {
            var name = CATEGORIES[i].toLowerCase().replace(' on call', '');
            if (text.indexOf(' ' + name + ' ') !== -1 ||
                text.indexOf(' ' + name.replace(/s$/, '') + ' ') !== -1) {
              return 'Yes — ' + CATEGORIES[i] + ' is one of the thirty-two services you can request through Luiso, alongside stays, cars and yachts.';
            }
          }
          if (has(text, [' stay', ' yacht', ' car ', ' cars ', ' chef', ' table',
                         'reservation', ' rent ', ' charter '])) {
            return SERVICES;
          }
          if (has(text, [' offer', ' deal'])) {
            return CANNOT;
          }
          return FALLBACK;
        }

        /* The joining answer carries one action: close the chat,
           scroll to the waitlist on this page, and put the cursor
           in the email field, ready to type. */
        function goToWaitlist() {
          panel.hidden = true;
          openButton.setAttribute('aria-expanded', 'false');
          if (waitlistSection.offsetParent === null) {
            /* The Terms page is showing and the waitlist is hidden
               with the rest of the home page — routing to it brings
               the home page back and scrolls there. */
            window.location.hash = 'waitlist';
            window.setTimeout(function () {
              waitlistEmail.focus({ preventScroll: true });
            }, reduceMotion ? 50 : 650);
            return;
          }
          waitlistSection.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'center'
          });
          waitlistEmail.focus({ preventScroll: true });
        }

        function addMessage(text, from, withJoinAction) {
          var bubble = document.createElement('div');
          bubble.className = 'chat-msg ' + from;
          bubble.appendChild(document.createTextNode(text));
          if (withJoinAction) {
            var action = document.createElement('button');
            action.type = 'button';
            action.className = 'chat-action';
            action.textContent = 'Join waitlist';
            action.addEventListener('click', goToWaitlist);
            bubble.appendChild(action);
          }
          messages.appendChild(bubble);
          messages.scrollTop = messages.scrollHeight;
          return bubble;
        }

        /* ---------- Phone + code login ----------
           Before the interview, the applicant logs in with their
           phone number and a one-time code — the same phone + OTP
           pattern as the rest of Luiso. The number is the identity:
           one application per phone number, so a returning applicant
           sees their profile, status at the top, instead of a new
           form, and updates their details there. Guided demo: no
           real code is sent (any 6 digits verify) and the registry
           above is in memory only, so nothing is saved yet. */
        function normalizePhoneKey(phone) {
          var digits = String(phone || '').replace(/\D/g, '');
          if (digits.length === 11 && digits.charAt(0) === '1') {
            digits = digits.slice(1);
          }
          return digits;
        }

        function formatPhone(phone) {
          var digits = String(phone || '').replace(/\D/g, '');
          var national = digits.length === 11 && digits.charAt(0) === '1' ?
            digits.slice(1) : digits;
          if (national.length === 10) {
            return '+1 (' + national.slice(0, 3) + ') ' +
              national.slice(3, 6) + '-' + national.slice(6);
          }
          return String(phone || '').trim();
        }

        function roleLabel(role) {
          return role === 'helper' ? 'helper' : role === 'host' ? 'host' : 'host or helper';
        }

        function updatesChannelText(profile) {
          if (profile && profile.whatsapp && profile.phone) {
            return 'via WhatsApp at ' + profile.phone;
          }
          if (profile && profile.email) return 'by email at ' + profile.email;
          if (profile && profile.phone) return 'by phone at ' + profile.phone;
          return 'by phone';
        }

        function resetChatForFlow(placeholder) {
          greeted = true;
          panel.classList.remove('review-open');
          panel.classList.remove('profile-open');
          /* The profile photo's object URL lives on the
             in-memory profile itself, so it survives moving
             between the review form and the profile view for
             this page session. Nothing is saved yet. */
          messages.innerHTML = '';
          chipsBar.hidden = true;
          input.value = '';
          input.placeholder = placeholder;
          panel.hidden = false;
          openButton.setAttribute('aria-expanded', 'true');
        }

        /* ---------- Location search & the actual pin ----------
           Real places, not just typed text. Search and reverse
           lookup use OpenStreetMap Nominatim (free, no API key);
           the map is Leaflet with OpenStreetMap tiles, lazy-loaded
           the first time a location search appears. Picking a
           result, using current location, tapping the map or
           dragging the pin all produce the same stored pin:
           coordinates, label, full address and the guest-visible
           area. The exact pin is what Luiso matches from and is
           private — guests see the area only, and the exact pin
           is shared only after a booking is paid and confirmed.
           Guided demo: pins live on the in-memory profile for
           this page session; nothing is saved yet. */
        var leafletPromise = null;
        var locationSearchCount = 0;
        var nominatimQueue = Promise.resolve();
        var lastNominatimAt = 0;

        function loadLeaflet() {
          if (window.L) return Promise.resolve(window.L);
          if (leafletPromise) return leafletPromise;
          leafletPromise = new Promise(function (resolve, reject) {
            var script = document.createElement('script');
            script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
            script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
            script.crossOrigin = '';
            script.onload = function () {
              if (window.L) resolve(window.L);
              else reject(new Error('Leaflet did not load'));
            };
            script.onerror = function () {
              leafletPromise = null;
              reject(new Error('Leaflet did not load'));
            };
            document.head.appendChild(script);
          });
          return leafletPromise;
        }

        function clonePin(pin) {
          if (!pin) return null;
          return {
            lat: pin.lat, lng: pin.lng, label: pin.label,
            addressText: pin.addressText, displayName: pin.displayName,
            areaLabel: pin.areaLabel, city: pin.city || '',
            source: pin.source || 'search', placeId: pin.placeId || null
          };
        }

        function normalizePin(raw) {
          if (!raw) return null;
          var lat = parseFloat(raw.lat);
          var lng = parseFloat(raw.lng);
          if (!isFinite(lat) || !isFinite(lng) ||
              lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
          var label = String(raw.label || 'Pinned location').trim();
          return {
            lat: Math.round(lat * 1000000) / 1000000,
            lng: Math.round(lng * 1000000) / 1000000,
            label: label,
            addressText: String(raw.addressText || raw.displayName || label).trim(),
            displayName: String(raw.displayName || raw.addressText || label).trim(),
            areaLabel: String(raw.areaLabel || label).trim(),
            city: raw.city || '',
            source: raw.source || 'search',
            placeId: raw.placeId || null
          };
        }

        function formatCoords(pin) {
          return pin ? pin.lat.toFixed(6) + ', ' + pin.lng.toFixed(6) : '';
        }

        /* One Nominatim result (search or reverse) becomes a pin:
           short label for lists, full address for the profile,
           and the area guests are allowed to see. */
        function pinFromNominatim(result, source) {
          if (!result) return null;
          var address = result.address || {};
          var city = address.city || address.town || address.village ||
            address.municipality || address.county || '';
          var neighbourhood = address.neighbourhood || address.suburb ||
            address.city_district || address.quarter || '';
          var displayName = result.display_name || '';
          var areaLabel = neighbourhood && city && neighbourhood !== city ?
            neighbourhood + ', ' + city :
            city || neighbourhood || address.state || address.country ||
            displayName.split(',')[0] || 'Pinned area';
          var street = [address.house_number, address.road]
            .filter(Boolean).join(' ');
          var name = result.name || address.amenity || address.building ||
            address.shop || address.tourism || address.leisure || '';
          var label = name || street || address.road || city ||
            displayName.split(',')[0] || 'Pinned location';
          var parts = [];
          if (name && street && name !== street && name !== address.road) {
            parts.push(name);
          }
          if (street) parts.push(street);
          else if (name) parts.push(name);
          if (city) parts.push(city);
          var stateZip = [address.state, address.postcode]
            .filter(Boolean).join(' ');
          if (stateZip) parts.push(stateZip);
          if (address.country) parts.push(address.country);
          var addressText = parts.length ? parts.join(', ') : displayName;
          return normalizePin({
            lat: result.lat, lng: result.lon, label: label,
            addressText: addressText, displayName: displayName || addressText,
            areaLabel: areaLabel, city: city, source: source || 'search',
            placeId: result.place_id ||
              (result.osm_type && result.osm_id ?
                result.osm_type + '/' + result.osm_id : null)
          });
        }

        function nominatimFetch(url, signal) {
          /* Nominatim fair use: at most one request a second.
             Searches and reverse lookups queue behind each other. */
          function run() {
            var wait = Math.max(0, 1100 - (Date.now() - lastNominatimAt));
            return new Promise(function (resolve) {
              window.setTimeout(resolve, wait);
            }).then(function () {
              lastNominatimAt = Date.now();
              var options = { headers: { 'Accept': 'application/json' } };
              if (signal) options.signal = signal;
              return fetch(url, options).catch(function (error) {
                if (error && error.name === 'AbortError') throw error;
                throw new Error('Place search could not reach ' +
                  'OpenStreetMap just now \u2014 check your connection ' +
                  'and try again, use your current location, tap the ' +
                  'map, or type the address below.');
              });
            }).then(function (response) {
              if (response.status === 429) {
                throw new Error('Too many searches just now \u2014 wait a moment and try again.');
              }
              if (!response.ok) {
                throw new Error('Place search is unavailable right now.');
              }
              return response.json();
            });
          }
          var result = nominatimQueue.then(run, run);
          nominatimQueue = result.catch(function () { return null; });
          return result;
        }

        function searchPlaces(query, signal) {
          var params = new URLSearchParams({
            format: 'jsonv2', addressdetails: '1', limit: '6',
            'accept-language': 'en', q: query
          });
          return nominatimFetch(
            'https://nominatim.openstreetmap.org/search?' + params.toString(),
            signal).then(function (results) {
              return (Array.isArray(results) ? results : [])
                .map(function (result) { return pinFromNominatim(result, 'search'); })
                .filter(Boolean);
            });
        }

        function reversePlace(lat, lng, source) {
          var params = new URLSearchParams({
            format: 'jsonv2', addressdetails: '1', zoom: '18',
            'accept-language': 'en', lat: String(lat), lon: String(lng)
          });
          return nominatimFetch(
            'https://nominatim.openstreetmap.org/reverse?' + params.toString()
          ).then(function (result) {
            if (!result || result.error) throw new Error('No address for that pin.');
            var pin = pinFromNominatim(result, source || 'map-pin');
            if (!pin) throw new Error('No address for that pin.');
            /* Keep the exact coordinates the user chose, not the
               centre of the nearest mapped building. */
            pin.lat = Math.round(lat * 1000000) / 1000000;
            pin.lng = Math.round(lng * 1000000) / 1000000;
            return pin;
          });
        }

        function pinMatchesLocation(pin, location) {
          if (!pin || !location) return false;
          var place = String(location).trim().toLowerCase();
          var label = String(pin.label || '').trim().toLowerCase();
          var area = String(pin.areaLabel || '').trim().toLowerCase();
          return place === label || place === area ||
            place.indexOf(label + ' \u2014') === 0 ||
            place.indexOf(label + ' -') === 0 ||
            (label && place.indexOf(label) !== -1);
        }

        function addServicePin(profile, pin) {
          var clean = normalizePin(pin);
          if (!clean) return null;
          if (!profile.servicePins) profile.servicePins = [];
          var known = profile.servicePins.some(function (existing) {
            return Math.abs(existing.lat - clean.lat) < 0.00001 &&
              Math.abs(existing.lng - clean.lng) < 0.00001 &&
              String(existing.label).toLowerCase() ===
                String(clean.label).toLowerCase();
          });
          if (!known) profile.servicePins.push(clean);
          return clean;
        }

        function allProfilePins(profile) {
          var entries = [];
          if (profile.addressPin) {
            entries.push({ kind: 'Company address', pin: profile.addressPin });
          }
          (profile.servicePins || []).forEach(function (pin) {
            entries.push({ kind: 'Service area', pin: pin });
          });
          return entries;
        }

        function luisoPinIcon() {
          return window.L.divIcon({
            className: 'luiso-pin',
            html: '<svg width="34" height="42" viewBox="0 0 34 42" aria-hidden="true">' +
              '<path d="M17 1C9.3 1 3 7.1 3 14.6 3 24.4 17 41 17 41s14-16.6 14-26.4C31 7.1 24.7 1 17 1z" fill="#eceff3" stroke="#0a0a0b" stroke-width="1.4"/>' +
              '<circle cx="17" cy="14.6" r="5.6" fill="#0d0d0f"/>' +
              '<circle cx="17" cy="14.6" r="2.1" fill="#d7dbe0"/></svg>',
            iconSize: [34, 42],
            iconAnchor: [17, 40]
          });
        }

        /* A Leaflet map that shows existing pins plus one candidate
           pin the user can drag. If Leaflet cannot load, the pin
           coordinates still stand on their own. */
        function mountPinMap(container, options) {
          options = options || {};
          var map = null;
          var layer = null;
          var existingPins = (options.existingPins || []).map(normalizePin).filter(Boolean);
          var candidatePin = normalizePin(options.candidate);
          var failed = false;

          function renderMarkers(fit) {
            if (!map || !layer) return;
            layer.clearLayers();
            var points = [];
            existingPins.forEach(function (pin) {
              window.L.marker([pin.lat, pin.lng], {
                icon: luisoPinIcon(), keyboard: false,
                title: pin.label
              }).addTo(layer);
              points.push([pin.lat, pin.lng]);
            });
            if (candidatePin) {
              var marker = window.L.marker([candidatePin.lat, candidatePin.lng], {
                icon: luisoPinIcon(),
                draggable: !!options.interactive,
                keyboard: !!options.interactive,
                title: candidatePin.label
              }).addTo(layer);
              if (options.interactive && options.onCandidateMove) {
                marker.on('dragend', function () {
                  var at = marker.getLatLng();
                  options.onCandidateMove(at.lat, at.lng);
                });
              }
              points.push([candidatePin.lat, candidatePin.lng]);
            }
            if (fit === false) return;
            if (points.length > 1) {
              map.fitBounds(points, { padding: [30, 30], maxZoom: 16 });
            } else if (points.length === 1) {
              map.setView(points[0], options.zoom || 15);
            } else {
              map.setView([25.7617, -80.1918], 11);
            }
          }

          function invalidate() {
            if (map) map.invalidateSize();
          }

          loadLeaflet().then(function (L) {
            if (!container.isConnected && !document.body.contains(container)) {
              /* The card may have been replaced before Leaflet
                 arrived; there is nothing to draw into. */
              if (!container.parentNode) return;
            }
            map = L.map(container, {
              scrollWheelZoom: false,
              zoomControl: true,
              attributionControl: true
            });
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
              maxZoom: 19,
              attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
            }).addTo(map);
            layer = L.layerGroup().addTo(map);
            if (options.interactive && options.onMapClick) {
              map.on('click', function (event) {
                options.onMapClick(event.latlng.lat, event.latlng.lng);
              });
            }
            renderMarkers(true);
            window.setTimeout(invalidate, 60);
            window.setTimeout(invalidate, 380);
          }).catch(function () {
            failed = true;
            container.classList.add('location-map-fallback');
            container.textContent = 'The map could not load here \u2014 ' +
              'search above still finds the real place, and your pin ' +
              'coordinates are kept with your profile.';
          });

          return {
            setPins: function (existing, candidate, fit) {
              existingPins = (existing || []).map(normalizePin).filter(Boolean);
              candidatePin = normalizePin(candidate);
              renderMarkers(fit);
              window.setTimeout(invalidate, 40);
            },
            invalidate: invalidate,
            failed: function () { return failed; }
          };
        }

        /* The reusable location search: type and real matching
           places appear, pick one and the pin drops, drag the pin
           or tap the map to adjust it, or pin current location.
           The interview confirms to move on; the profile form
           confirms to save the pin with the profile. */
        function createLocationSearch(config) {
          config = config || {};
          locationSearchCount += 1;
          var uid = 'location-search-' + locationSearchCount;
          var candidate = normalizePin(config.initialPin);
          var existingPins = (config.existingPins || [])
            .map(normalizePin).filter(Boolean);
          var disabled = false;
          var searchSeq = 0;
          var reverseSeq = 0;
          var debounceTimer = null;
          var abortController = null;
          var lastResults = [];

          var wrap = document.createElement('section');
          wrap.className = 'location-search' +
            (config.interview ? ' location-search-interview' : '') +
            (config.inReview ? ' in-review' : '');
          wrap.setAttribute('aria-label', config.title || 'Location search');

          if (config.title) {
            var title = document.createElement('p');
            title.className = 'location-search-title';
            title.textContent = config.title;
            wrap.appendChild(title);
          }

          var label = document.createElement('label');
          label.className = 'location-search-label';
          label.htmlFor = uid + '-input';
          label.textContent = config.label || 'Search for the place';
          wrap.appendChild(label);

          var row = document.createElement('div');
          row.className = 'location-search-row';
          var searchInput = document.createElement('input');
          searchInput.id = uid + '-input';
          searchInput.className = 'location-search-input';
          searchInput.type = 'search';
          searchInput.autocomplete = 'off';
          searchInput.setAttribute('inputmode', 'search');
          searchInput.setAttribute('role', 'combobox');
          searchInput.setAttribute('aria-autocomplete', 'list');
          searchInput.setAttribute('aria-expanded', 'false');
          searchInput.setAttribute('aria-controls', uid + '-results');
          searchInput.placeholder = config.placeholder ||
            'Place, street address, neighborhood or city';
          if (config.initialQuery) searchInput.value = config.initialQuery;
          else if (candidate) searchInput.value = candidate.addressText;
          row.appendChild(searchInput);
          var searchButton = document.createElement('button');
          searchButton.type = 'button';
          searchButton.className = 'otp-link-button location-search-go';
          searchButton.textContent = 'Search';
          row.appendChild(searchButton);
          wrap.appendChild(row);

          if (config.help) {
            var help = document.createElement('p');
            help.className = 'location-search-help';
            help.textContent = config.help;
            wrap.appendChild(help);
          }

          var status = document.createElement('p');
          status.className = 'location-search-status';
          status.setAttribute('aria-live', 'polite');
          wrap.appendChild(status);

          var results = document.createElement('div');
          results.id = uid + '-results';
          results.className = 'location-search-results';
          results.setAttribute('role', 'listbox');
          results.setAttribute('aria-label', 'Matching places');
          results.hidden = true;
          wrap.appendChild(results);

          var mapEl = document.createElement('div');
          mapEl.className = 'location-map';
          mapEl.setAttribute('role', 'img');
          mapEl.setAttribute('aria-label',
            'Map preview \u2014 search above, use your current location, ' +
            'or tap the map to drop your pin');
          wrap.appendChild(mapEl);

          var summary = document.createElement('div');
          summary.className = 'location-pin-summary';
          summary.hidden = true;
          var summaryTitle = document.createElement('strong');
          var summaryAddress = document.createElement('span');
          var summaryArea = document.createElement('span');
          var summaryCoords = document.createElement('span');
          summaryCoords.className = 'location-pin-coords';
          summary.appendChild(summaryTitle);
          summary.appendChild(summaryAddress);
          summary.appendChild(summaryArea);
          summary.appendChild(summaryCoords);
          wrap.appendChild(summary);

          var actions = document.createElement('div');
          actions.className = 'location-search-actions';
          var currentButton = document.createElement('button');
          currentButton.type = 'button';
          currentButton.className = 'otp-link-button location-current';
          currentButton.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
            '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none"/>' +
            '<path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>';
          var currentLabel = document.createElement('span');
          currentLabel.textContent = 'Use my current location';
          currentButton.appendChild(currentLabel);
          actions.appendChild(currentButton);
          var confirmButton = document.createElement('button');
          confirmButton.type = 'button';
          confirmButton.className = 'chat-action';
          confirmButton.textContent = config.confirmLabel || 'Use this pin';
          confirmButton.disabled = !candidate;
          actions.appendChild(confirmButton);
          wrap.appendChild(actions);

          function setStatus(text, isError) {
            status.textContent = text || '';
            status.className = 'location-search-status' +
              (isError ? ' is-error' : '');
          }

          function renderSummary() {
            if (!candidate) {
              summary.hidden = true;
              return;
            }
            summary.hidden = false;
            summaryTitle.textContent = candidate.label;
            summaryAddress.textContent = candidate.addressText;
            summaryArea.textContent = 'Guests see the area only: ' +
              candidate.areaLabel +
              '. The exact pin stays private until a booking is paid and confirmed.';
            summaryCoords.textContent = 'Pin: ' + formatCoords(candidate) +
              (candidate.source === 'current-location' ?
                ' \u00B7 from your current location' :
                candidate.source === 'map-pin' ?
                  ' \u00B7 placed on the map' : ' \u00B7 from place search');
          }

          var mapApi = mountPinMap(mapEl, {
            zoom: config.zoom || 15,
            candidate: candidate,
            existingPins: existingPins,
            interactive: true,
            onMapClick: function (lat, lng) { handleMapPoint(lat, lng); },
            onCandidateMove: function (lat, lng) { handleMapPoint(lat, lng); }
          });

          function updateMap(fit) {
            mapApi.setPins(existingPins, candidate, fit);
          }

          function hideResults() {
            results.hidden = true;
            results.innerHTML = '';
            searchInput.setAttribute('aria-expanded', 'false');
          }

          function selectPin(pin, statusText) {
            if (disabled || searchInput.disabled) return;
            candidate = normalizePin(pin);
            if (!candidate) return;
            searchInput.value = candidate.addressText;
            hideResults();
            confirmButton.disabled = false;
            renderSummary();
            updateMap(true);
            setStatus(statusText ||
              'Pin dropped at the actual location. Drag it or tap the map ' +
              'to adjust it, then tap \u201C' +
              (config.confirmLabel || 'Use this pin') + '\u201D.');
            if (config.onCandidateChange) {
              config.onCandidateChange(clonePin(candidate));
            }
          }

          function handleMapPoint(lat, lng) {
            if (disabled || searchInput.disabled) return;
            reverseSeq += 1;
            var seq = reverseSeq;
            var basic = normalizePin({
              lat: lat, lng: lng, label: 'Pinned location',
              addressText: 'Pin at ' + lat.toFixed(6) + ', ' + lng.toFixed(6),
              displayName: 'Pin at ' + lat.toFixed(6) + ', ' + lng.toFixed(6),
              areaLabel: 'Checking the area\u2026', source: 'map-pin'
            });
            candidate = basic;
            confirmButton.disabled = false;
            renderSummary();
            updateMap(false);
            setStatus('Pin placed \u2014 checking that exact spot\u2026');
            if (config.onCandidateChange) {
              config.onCandidateChange(clonePin(candidate));
            }
            reversePlace(lat, lng, 'map-pin').then(function (pin) {
              if (seq !== reverseSeq || disabled || searchInput.disabled) return;
              selectPin(pin,
                'Pin placed on the map. Drag it to adjust, then tap \u201C' +
                (config.confirmLabel || 'Use this pin') + '\u201D.');
            }).catch(function () {
              if (seq !== reverseSeq || disabled || searchInput.disabled) return;
              candidate.areaLabel = 'Area to confirm';
              renderSummary();
              setStatus('Pin placed at ' + formatCoords(candidate) +
                '. I could not name that spot, but the pin itself is kept.');
              if (config.onCandidateChange) {
                config.onCandidateChange(clonePin(candidate));
              }
            });
          }

          function renderResults(pins) {
            lastResults = pins;
            results.innerHTML = '';
            if (!pins.length) {
              hideResults();
              setStatus('No real places matched that. Check the spelling, ' +
                'add the city, use your current location, or tap the map ' +
                'to drop the pin yourself.', true);
              return;
            }
            pins.forEach(function (pin) {
              var option = document.createElement('button');
              option.type = 'button';
              option.className = 'location-result';
              option.setAttribute('role', 'option');
              option.setAttribute('aria-selected', 'false');
              var strong = document.createElement('strong');
              strong.textContent = pin.label;
              var detail = document.createElement('span');
              detail.textContent = pin.displayName;
              option.appendChild(strong);
              option.appendChild(detail);
              option.addEventListener('click', function () {
                selectPin(pin);
                confirmButton.focus();
              });
              results.appendChild(option);
            });
            results.hidden = false;
            searchInput.setAttribute('aria-expanded', 'true');
            setStatus(pins.length === 1 ?
              'One matching place \u2014 tap it to drop the pin.' :
              pins.length + ' matching places \u2014 tap yours to drop the pin.');
          }

          function runSearch() {
            if (disabled || searchInput.disabled) return;
            var query = searchInput.value.trim();
            if (query.length < 3) {
              hideResults();
              setStatus('Type at least a few letters \u2014 a place, street, ' +
                'neighborhood or city \u2014 and real matches will appear.');
              return;
            }
            searchSeq += 1;
            var seq = searchSeq;
            if (abortController && abortController.abort) abortController.abort();
            abortController = window.AbortController ?
              new AbortController() : null;
            setStatus('Searching real places\u2026');
            searchPlaces(query, abortController ? abortController.signal : null)
              .then(function (pins) {
                if (seq !== searchSeq || disabled || searchInput.disabled) return;
                renderResults(pins);
              }).catch(function (error) {
                if (seq !== searchSeq || disabled || searchInput.disabled) return;
                if (error && error.name === 'AbortError') return;
                hideResults();
                setStatus((error && error.message) ||
                  'Place search is unavailable right now. You can still ' +
                  'use your current location, tap the map, or type the ' +
                  'address in the chat below.', true);
              });
          }

          searchInput.addEventListener('input', function () {
            if (disabled || searchInput.disabled) return;
            window.clearTimeout(debounceTimer);
            if (searchInput.value.trim().length < 3) {
              hideResults();
              return;
            }
            debounceTimer = window.setTimeout(runSearch, 450);
          });
          searchInput.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
              event.preventDefault();
              var first = results.querySelector('.location-result');
              if (!results.hidden && first) first.click();
              else runSearch();
            } else if (event.key === 'ArrowDown' && !results.hidden) {
              var firstResult = results.querySelector('.location-result');
              if (firstResult) {
                event.preventDefault();
                firstResult.focus();
              }
            }
          });
          searchButton.addEventListener('click', runSearch);
          searchInput.addEventListener('focus', function () {
            if (config.initialQuery && !candidate &&
                searchInput.value === config.initialQuery) {
              searchInput.select();
            }
          });

          currentButton.addEventListener('click', function () {
            if (disabled || searchInput.disabled) return;
            if (!navigator.geolocation) {
              setStatus('Current location is not available in this browser ' +
                '\u2014 search above or tap the map instead.', true);
              return;
            }
            currentButton.disabled = true;
            currentLabel.textContent = 'Finding you\u2026';
            setStatus('Asking your device for your current location\u2026');
            navigator.geolocation.getCurrentPosition(function (position) {
              var lat = position.coords.latitude;
              var lng = position.coords.longitude;
              reverseSeq += 1;
              var seq = reverseSeq;
              reversePlace(lat, lng, 'current-location').then(function (pin) {
                currentButton.disabled = disabled || searchInput.disabled;
                currentLabel.textContent = 'Use my current location';
                if (seq !== reverseSeq || disabled || searchInput.disabled) return;
                selectPin(pin,
                  'Pinned where you are now. Drag the pin if it needs ' +
                  'adjusting, then tap \u201C' +
                  (config.confirmLabel || 'Use this pin') + '\u201D.');
                confirmButton.focus();
              }).catch(function () {
                currentButton.disabled = disabled || searchInput.disabled;
                currentLabel.textContent = 'Use my current location';
                if (seq !== reverseSeq || disabled || searchInput.disabled) return;
                selectPin(normalizePin({
                  lat: lat, lng: lng, label: 'Current location',
                  addressText: 'Current location (' +
                    lat.toFixed(6) + ', ' + lng.toFixed(6) + ')',
                  displayName: 'Current location',
                  areaLabel: 'Area to confirm',
                  source: 'current-location'
                }), 'Pinned where you are now at ' +
                  lat.toFixed(6) + ', ' + lng.toFixed(6) +
                  '. Drag the pin if it needs adjusting.');
                confirmButton.focus();
              });
            }, function (error) {
              currentButton.disabled = disabled || searchInput.disabled;
              currentLabel.textContent = 'Use my current location';
              if (disabled || searchInput.disabled) return;
              setStatus(error && error.code === 1 ?
                'Location permission was off, so I could not pin where ' +
                'you are. Search above or tap the map instead \u2014 ' +
                'nothing was shared.' :
                'I could not get your current location just now. Search ' +
                'above or tap the map instead.', true);
            }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
          });

          confirmButton.addEventListener('click', function () {
            if (disabled || searchInput.disabled || !candidate) return;
            if (config.onConfirm) config.onConfirm(clonePin(candidate), api);
          });

          renderSummary();
          if (candidate) {
            setStatus(config.initialStatus ||
              'Your pin is on the map. Search to move it, drag it, tap ' +
              'the map, or use your current location.');
          } else if (config.initialQuery) {
            setStatus('Tap Search to find it, type the address to see ' +
              'real matches, or use your current location.');
          }

          var api = {
            element: wrap,
            getCandidate: function () { return clonePin(candidate); },
            setCandidate: function (pin, statusText) { selectPin(pin, statusText); },
            setExistingPins: function (pins, fit) {
              existingPins = (pins || []).map(normalizePin).filter(Boolean);
              updateMap(fit !== false);
            },
            clearCandidate: function (statusText) {
              candidate = null;
              searchInput.value = '';
              hideResults();
              confirmButton.disabled = true;
              renderSummary();
              updateMap(true);
              if (statusText) setStatus(statusText);
            },
            setStatus: setStatus,
            disable: function () {
              disabled = true;
              searchInput.disabled = true;
              searchButton.disabled = true;
              currentButton.disabled = true;
              confirmButton.disabled = true;
              hideResults();
            },
            complete: function (text) {
              api.disable();
              wrap.classList.add('is-complete');
              if (text) setStatus(text);
            },
            focusInput: function () { searchInput.focus(); },
            getQuery: function () { return searchInput.value.trim(); },
            invalidateMap: function () { mapApi.invalidate(); }
          };
          return api;
        }

        function startOtpLogin(role, seedText) {
          application = null;
          statusRecord = null;
          otpLogin = {
            role: role || null,
            seedText: seedText || null,
            stage: 'phone',
            phone: '',
            phoneKey: ''
          };
          resetChatForFlow('Log in above\u2026');
          addMessage('Hi! I\u2019m happy you\u2019re interested in becoming one of our ' +
            (role === 'helper' ? 'helpers' : role === 'host' ? 'hosts' : 'hosts or helpers') +
            '.\nFirst, log in with your phone number \u2014 one application per phone number. If you have already applied, you will see your profile instead of starting again.', 'from-luiso');
          renderOtpCard();
        }

        function renderOtpCard() {
          var form = document.createElement('form');
          form.className = 'otp-card';
          form.noValidate = true;
          form.setAttribute('aria-label', 'Log in with your phone number');
          messages.appendChild(form);
          var fieldInput = null;

          function showError(error, field, message) {
            error.textContent = message;
            error.hidden = false;
            field.setAttribute('aria-invalid', 'true');
            field.focus();
          }

          function renderStep() {
            form.innerHTML = '';
            var heading = document.createElement('h3');
            var intro = document.createElement('p');
            intro.className = 'otp-intro';
            var field = document.createElement('div');
            field.className = 'otp-field';
            var label = document.createElement('label');
            fieldInput = document.createElement('input');
            var error = document.createElement('p');
            error.className = 'otp-error';
            error.setAttribute('role', 'alert');
            error.hidden = true;
            var submit = document.createElement('button');
            submit.type = 'submit';
            submit.className = 'chat-action otp-submit';
            var note = document.createElement('p');
            note.className = 'otp-note';
            note.setAttribute('role', 'status');

            if (otpLogin.stage === 'phone') {
              heading.textContent = 'Log in to apply';
              intro.textContent = 'Enter your phone number and we\u2019ll text you a code. One application per phone number \u2014 returning applicants see their profile instead of a new form.';
              label.htmlFor = 'otp-phone';
              label.textContent = 'Phone number (with area code)';
              fieldInput.id = 'otp-phone';
              fieldInput.type = 'tel';
              fieldInput.autocomplete = 'tel';
              fieldInput.setAttribute('inputmode', 'tel');
              fieldInput.placeholder = '+1 305 555 0123';
              fieldInput.value = otpLogin.phone;
              submit.textContent = 'Text me a code';
              note.textContent = 'Guided demo \u2014 no code is sent and nothing is saved yet.';
            } else {
              heading.textContent = 'Enter your code';
              intro.textContent = 'We sent a 6-digit code to ' + otpLogin.phone + '.';
              label.htmlFor = 'otp-code';
              label.textContent = '6-digit code';
              fieldInput.id = 'otp-code';
              fieldInput.type = 'text';
              fieldInput.className = 'otp-code';
              fieldInput.autocomplete = 'one-time-code';
              fieldInput.setAttribute('inputmode', 'numeric');
              fieldInput.maxLength = 6;
              fieldInput.placeholder = '123456';
              submit.textContent = 'Verify and continue';
              note.textContent = 'Guided demo \u2014 no text was sent, so enter any 6-digit code.';
            }

            field.appendChild(label);
            field.appendChild(fieldInput);
            form.appendChild(heading);
            form.appendChild(intro);
            form.appendChild(field);
            form.appendChild(error);
            form.appendChild(submit);

            if (otpLogin.stage === 'code') {
              var secondary = document.createElement('div');
              secondary.className = 'otp-secondary';
              var resend = document.createElement('button');
              resend.type = 'button';
              resend.className = 'otp-link-button';
              resend.textContent = 'Resend code';
              resend.addEventListener('click', function () {
                fieldInput.value = '';
                fieldInput.removeAttribute('aria-invalid');
                error.hidden = true;
                note.textContent = 'Guided demo \u2014 no new code was sent. Enter any 6-digit code.';
                fieldInput.focus();
              });
              var different = document.createElement('button');
              different.type = 'button';
              different.className = 'otp-link-button';
              different.textContent = 'Use a different number';
              different.addEventListener('click', function () {
                otpLogin.stage = 'phone';
                renderStep();
              });
              secondary.appendChild(resend);
              secondary.appendChild(different);
              form.appendChild(secondary);
            }
            form.appendChild(note);

            fieldInput.addEventListener('input', function () {
              fieldInput.removeAttribute('aria-invalid');
              error.hidden = true;
            });
            otpLogin.focusField = function () { fieldInput.focus(); };
            otpLogin.submitValue = function (value) {
              fieldInput.value = value;
              submitStep(error);
            };
            messages.scrollTop = Math.max(0,
              form.offsetTop - messages.offsetTop - 18);
            fieldInput.focus({ preventScroll: true });
          }

          function submitStep(error) {
            if (!otpLogin) return;
            var value = fieldInput.value.trim();
            if (otpLogin.stage === 'phone') {
              var digits = value.replace(/\D/g, '');
              if (/[a-z]/i.test(value) || digits.length < 10 || digits.length > 15) {
                showError(error, fieldInput,
                  'Please add your phone number with area code.');
                return;
              }
              otpLogin.phone = formatPhone(value);
              otpLogin.phoneKey = normalizePhoneKey(value);
              otpLogin.stage = 'code';
              renderStep();
              return;
            }
            var code = value.replace(/[\s-]/g, '');
            if (!/^\d{6}$/.test(code)) {
              showError(error, fieldInput,
                'Please enter the 6-digit code.');
              return;
            }
            var role = otpLogin.role;
            var seedText = otpLogin.seedText;
            var phone = otpLogin.phone;
            var phoneKey = otpLogin.phoneKey;
            otpLogin = null;
            var existing = applicationsByPhone[phoneKey];
            if (existing) {
              showApplicationStatus(existing, role);
              return;
            }
            startApplication(role, seedText, { phone: phone, phoneKey: phoneKey });
          }

          form.addEventListener('submit', function (event) {
            event.preventDefault();
            var error = form.querySelector('.otp-error');
            if (error) submitStep(error);
          });
          renderStep();
          return form;
        }

        /* The applicant's profile — what they land on after
           logging in with their phone number and finishing the
           application, and what a returning applicant sees
           instead of a second form. Status at the very top
           (pending while under review, "You’re on the list"
           once approved), then photo, name and job title, and
           everything the interview collected: company, website,
           categories and services, providing services at, their
           stored map pin (company address and service area), days
           and hours of operation, experience, bio, licenses,
           inventory, phone, WhatsApp and email. They update
           their details from here. Guided demo: the profile
           lives only in memory for this page session. */
        function profileLocations(profile) {
          var locations = [];
          if (profile.venues && profile.venues.length) {
            var area = cleanCollected(profile.area);
            var city = profile.venueCity ||
              (area && area.indexOf(';') === -1 &&
                profile.venues.indexOf(area) === -1 ? area : '');
            locations = profile.venues.map(function (venue) {
              return city && venue.indexOf(city) === -1 ?
                venue + ' \u2014 ' + city : venue;
            });
          } else if (cleanCollected(profile.area)) {
            locations = cleanCollected(profile.area)
              .split(/\s*;\s*/).filter(Boolean);
          }
          return locations.filter(function (location, index) {
            return locations.indexOf(location) === index;
          });
        }

        function renderApplicantProfile(record, attemptedRole) {
          var profile = record.profile;
          var displayStatus = record.status;
          panel.classList.remove('review-open');
          panel.classList.add('profile-open');

          var card = document.createElement('section');
          card.className = 'application-status applicant-profile';
          card.setAttribute('aria-label', 'Your profile');

          /* Status first, at the top of the profile. */
          var statusBlock = document.createElement('div');
          statusBlock.className = 'profile-status';
          var statusTop = document.createElement('div');
          statusTop.className = 'profile-status-top';
          var statusPill = document.createElement('span');
          statusPill.className = 'profile-status-pill';
          statusTop.appendChild(statusPill);
          var roleLine = document.createElement('span');
          roleLine.className = 'profile-role';
          roleLine.textContent = record.role ?
            roleLabel(record.role).replace(/^\w/, function (c) {
              return c.toUpperCase();
            }) + ' application' : 'Application';
          statusTop.appendChild(roleLine);
          statusBlock.appendChild(statusTop);
          var heading = document.createElement('h3');
          heading.tabIndex = -1;
          statusBlock.appendChild(heading);
          var intro = document.createElement('p');
          intro.className = 'status-intro';
          statusBlock.appendChild(intro);
          card.appendChild(statusBlock);

          if (attemptedRole && record.role && attemptedRole !== record.role) {
            var mismatch = document.createElement('p');
            mismatch.className = 'status-notice';
            mismatch.textContent = 'This number already has a ' +
              roleLabel(record.role) + ' application, so I didn\u2019t start a new ' +
              roleLabel(attemptedRole) + ' one. You can update your details from your profile below.';
            card.appendChild(mismatch);
          }

          /* Photo, name, job title and company. */
          var identity = document.createElement('div');
          identity.className = 'profile-identity';
          var photo = document.createElement('div');
          photo.className = 'profile-photo';
          if (profile.photoUrl) {
            var photoImg = document.createElement('img');
            photoImg.src = profile.photoUrl;
            photoImg.alt = 'Your profile photo';
            photo.appendChild(photoImg);
          } else {
            photo.setAttribute('aria-hidden', 'true');
            var initials = document.createElement('span');
            initials.textContent = initialsFor(profile.fullName);
            photo.appendChild(initials);
          }
          identity.appendChild(photo);
          var identityText = document.createElement('div');
          identityText.className = 'profile-identity-text';
          var name = document.createElement('p');
          name.className = 'profile-name';
          name.textContent = cleanCollected(profile.fullName) || 'Your name';
          identityText.appendChild(name);
          var jobTitle = jobTitleValue(profile);
          var company = cleanCollected(profile.company);
          var titleLine = [jobTitle, company].filter(Boolean).join(' \u00B7 ');
          if (titleLine) {
            var title = document.createElement('p');
            title.className = 'profile-title';
            title.textContent = titleLine;
            identityText.appendChild(title);
          }
          identity.appendChild(identityText);
          card.appendChild(identity);

          function profileSection(sectionTitle) {
            var section = document.createElement('div');
            section.className = 'profile-section';
            var sectionHeading = document.createElement('h4');
            sectionHeading.className = 'profile-section-title';
            sectionHeading.textContent = sectionTitle;
            section.appendChild(sectionHeading);
            card.appendChild(section);
            return section;
          }

          function profileRows(section, rows) {
            var list = document.createElement('dl');
            list.className = 'profile-rows';
            rows.forEach(function (row) {
              if (row[1] === null) return;
              var wrap = document.createElement('div');
              var term = document.createElement('dt');
              term.textContent = row[0];
              var detail = document.createElement('dd');
              if (row[2]) {
                detail.appendChild(row[2]);
              } else if (row[1]) {
                detail.textContent = row[1];
              } else {
                detail.className = 'profile-empty';
                detail.textContent = 'Not added yet';
              }
              wrap.appendChild(term);
              wrap.appendChild(detail);
              list.appendChild(wrap);
            });
            section.appendChild(list);
            return list;
          }

          var website = cleanCollected(profile.website);
          var websiteLink = null;
          if (website &&
              /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(website)) {
            websiteLink = document.createElement('a');
            websiteLink.className = 'profile-link';
            websiteLink.href = /^https?:\/\//i.test(website) ?
              website : 'https://' + website;
            websiteLink.target = '_blank';
            websiteLink.rel = 'noopener noreferrer';
            websiteLink.textContent = website.replace(/^https?:\/\//i, '');
          }
          profileRows(profileSection('Company'), [
            ['Company', company],
            ['Address', cleanCollected(profile.address)],
            ['Website', website, websiteLink]
          ]);

          var servicesSection = profileSection('Categories & services');
          if (profile.categories.length) {
            var pills = document.createElement('div');
            pills.className = 'profile-pills';
            pills.setAttribute('aria-label', 'Categories and services you offer');
            profile.categories.forEach(function (category) {
              var pill = document.createElement('span');
              pill.className = 'profile-pill';
              pill.textContent = category;
              pills.appendChild(pill);
            });
            servicesSection.appendChild(pills);
          }
          var serviceRows = [];
          if (!profile.categories.length) {
            serviceRows.push(['Categories', '']);
          }
          if (profile.primary && profile.categories.length > 1) {
            serviceRows.push(['Main category', profile.primary]);
          }
          if (serviceDetailsValue(profile)) {
            serviceRows.push(['Service details', serviceDetailsValue(profile)]);
          }
          if (serviceRows.length) profileRows(servicesSection, serviceRows);

          profileRows(profileSection('Providing services at'), [
            ['Locations', profileLocations(profile).join('\n')]
          ]);

          /* The actual pin, stored from place search, current
             location or the map itself — not just typed text.
             This is what Luiso matches from. The applicant sees
             their own exact pin here; guests see the area only,
             and the exact pin is shared only after a booking is
             paid and confirmed. */
          var pinEntries = allProfilePins(profile);
          var guestAreas = [];
          pinEntries.forEach(function (entry) {
            if (entry.pin.areaLabel &&
                guestAreas.indexOf(entry.pin.areaLabel) === -1) {
              guestAreas.push(entry.pin.areaLabel);
            }
          });
          var locationSection = profileSection('Location & pin');
          profileRows(locationSection, [
            ['Company pin', profile.addressPin ?
              profile.addressPin.label + '\n' +
                profile.addressPin.areaLabel + '\n' +
                formatCoords(profile.addressPin) : ''],
            ['Service pins', (profile.servicePins || []).map(function (pin) {
              return pin.label + ' \u2014 ' + pin.areaLabel + '\n' +
                formatCoords(pin);
            }).join('\n')],
            ['Guests see', guestAreas.length ? guestAreas.join('\n') :
              profileLocations(profile).join('\n')]
          ]);
          if (pinEntries.length) {
            var profileMapWrap = document.createElement('div');
            profileMapWrap.className = 'profile-map-wrap';
            var profileMap = document.createElement('div');
            profileMap.className = 'location-map profile-map';
            profileMap.setAttribute('role', 'img');
            profileMap.setAttribute('aria-label',
              'Map of your stored pin' +
              (pinEntries.length > 1 ? 's' : '') + ': ' +
              pinEntries.map(function (entry) {
                return entry.kind + ' at ' + entry.pin.label +
                  ', ' + entry.pin.areaLabel;
              }).join('; '));
            profileMapWrap.appendChild(profileMap);
            var pinNote = document.createElement('p');
            pinNote.className = 'profile-pin-note';
            pinNote.textContent = 'This pin is what I match from. ' +
              'It stays private \u2014 guests see the area only, and ' +
              'your exact pin is shared only after a booking is paid ' +
              'and confirmed. Update your details to search again and ' +
              'move the pin.';
            profileMapWrap.appendChild(pinNote);
            locationSection.appendChild(profileMapWrap);
            var mapPins = [];
            pinEntries.forEach(function (entry) {
              var duplicate = mapPins.some(function (pin) {
                return Math.abs(pin.lat - entry.pin.lat) < 0.00001 &&
                  Math.abs(pin.lng - entry.pin.lng) < 0.00001;
              });
              if (!duplicate) mapPins.push(entry.pin);
            });
            mountPinMap(profileMap, {
              zoom: 14, existingPins: mapPins, interactive: false
            });
          } else {
            var noPinNote = document.createElement('p');
            noPinNote.className = 'profile-pin-note';
            noPinNote.style.padding = '0 18px';
            noPinNote.textContent = 'No pin yet. Update your details ' +
              'to search for your company address or service area and ' +
              'drop your actual pin \u2014 that pin is what I match ' +
              'from, and guests would see the area only.';
            locationSection.appendChild(noPinNote);
          }

          var schedule = profile.operatingDays && profile.operatingDays.length &&
              profile.operatingHours ? formatOperatingSchedule(profile) : '';
          profileRows(profileSection('Days & hours of operation'), [
            ['Days & hours', schedule],
            ['Availability', cleanCollected(profile.availability) || null]
          ]);

          var longFunction = cleanCollected(profile.companyFunction);
          profileRows(profileSection('Experience & bio'), [
            ['Experience', experienceValue(profile)],
            ['Bio', cleanCollected(profile.strengths) ||
              (longFunction.length > 50 ? longFunction : '')]
          ]);

          var licenses = (profile.licenses || []).slice();
          if (profile.licenseNote &&
              licenses.indexOf(profile.licenseNote) === -1) {
            licenses.push(profile.licenseNote);
          }
          profileRows(profileSection('Licenses'), [
            ['Licenses', licenses.join('\n')]
          ]);

          function yesNo(value) {
            return value === 'yes' ? 'Yes' : value === 'no' ? 'No' : '';
          }
          profileRows(profileSection('Inventory'), [
            ['Own inventory', yesNo(inventoryValue(profile, 'own'))],
            ['Others\u2019 inventory', yesNo(inventoryValue(profile, 'others'))]
          ]);

          var phone = profile.phone || record.phone || '';
          profileRows(profileSection('Contact'), [
            ['Phone', phone],
            ['WhatsApp', profile.whatsapp === true ?
              'Yes' + (phone ? ' \u2014 ' + phone : '') :
              profile.whatsapp === false ? 'No' : ''],
            ['Email', profile.email || '']
          ]);

          var actions = document.createElement('div');
          actions.className = 'status-actions';
          if (!record.submitted) {
            var continueButton = document.createElement('button');
            continueButton.type = 'button';
            continueButton.className = 'chat-action';
            continueButton.textContent = 'Continue your application';
            continueButton.addEventListener('click', function () {
              continueApplication(record);
            });
            actions.appendChild(continueButton);
          }
          var updateButton = document.createElement('button');
          updateButton.type = 'button';
          updateButton.className = record.submitted ?
            'chat-action' : 'otp-link-button';
          updateButton.textContent = 'Update your details';
          updateButton.addEventListener('click', function () {
            updateApplicationDetails(record);
          });
          actions.appendChild(updateButton);
          var differentButton = document.createElement('button');
          differentButton.type = 'button';
          differentButton.className = 'otp-link-button';
          differentButton.textContent = 'Use a different number';
          differentButton.addEventListener('click', function () {
            startOtpLogin(attemptedRole || record.role);
          });
          actions.appendChild(differentButton);
          card.appendChild(actions);

          var previewButtons = [];
          function scrollToProfile() {
            messages.scrollTop += card.getBoundingClientRect().top -
              messages.getBoundingClientRect().top - 18;
          }
          function renderStatusText() {
            var onList = displayStatus === 'waitlist';
            statusPill.textContent = onList ? 'On the list' : 'Pending';
            statusPill.className = 'profile-status-pill' +
              (onList ? ' on-list' : '');
            if (onList) {
              heading.textContent = 'You\u2019re on the list';
              intro.textContent = 'Your ' + roleLabel(record.role) +
                ' application is on the waitlist with this full profile. ' +
                'We\u2019ll send you updates on launch ' +
                updatesChannelText(profile) +
                '. You don\u2019t need to apply again \u2014 update your details here if anything changes.';
            } else if (record.submitted) {
              heading.textContent = 'Your application is pending';
              intro.textContent = 'Your ' + roleLabel(record.role) +
                ' application is under review. Once you are approved, you will be on the waitlist. ' +
                'We\u2019ll send you updates ' + updatesChannelText(profile) +
                '. You don\u2019t need to apply again \u2014 update your details here if anything changes.';
            } else {
              heading.textContent = 'Your application is pending';
              intro.textContent = 'You started a ' + roleLabel(record.role) +
                ' application with this number and it is pending. Continue where you left off, or update your details \u2014 one application per phone number, so this is the one to finish.';
            }
            previewButtons.forEach(function (button) {
              button.setAttribute('aria-pressed',
                button.getAttribute('data-status') === displayStatus ?
                  'true' : 'false');
            });
          }

          if (record.submitted) {
            var preview = document.createElement('div');
            preview.className = 'status-preview';
            var previewLabel = document.createElement('span');
            previewLabel.textContent = 'Demo preview:';
            preview.appendChild(previewLabel);
            [['pending', 'Pending'], ['waitlist', 'You\u2019re on the list']]
              .forEach(function (option) {
                var button = document.createElement('button');
                button.type = 'button';
                button.className = 'review-toggle-pill';
                button.setAttribute('data-status', option[0]);
                button.textContent = option[1];
                button.addEventListener('click', function () {
                  displayStatus = option[0];
                  renderStatusText();
                  scrollToProfile();
                });
                previewButtons.push(button);
                preview.appendChild(button);
              });
            card.appendChild(preview);
          }

          var note = document.createElement('p');
          note.className = 'profile-note';
          note.textContent = 'Guided demo \u2014 this profile and its pin live only in this page session; nothing is saved yet. Your personal information stays private, guests see the area only, and your exact pin is shared only after a booking is paid and confirmed.';
          card.appendChild(note);

          renderStatusText();
          messages.appendChild(card);
          scrollToProfile();
          /* The panel widens for the profile; settle the scroll
             again once that transition has finished. */
          window.setTimeout(scrollToProfile, reduceMotion ? 0 : 300);
          heading.focus({ preventScroll: true });
          return card;
        }

        /* A returning applicant lands on their profile, never a
           second form. */
        function showApplicationStatus(record, attemptedRole, notice) {
          application = null;
          otpLogin = null;
          statusRecord = record;
          resetChatForFlow('Ask about Luiso\u2026');
          addMessage(notice ||
            'Welcome back \u2014 this number already has an application, so I didn\u2019t start a new one. Here is your profile.',
            'from-luiso');
          renderApplicantProfile(record, attemptedRole);
        }

        function continueApplication(record) {
          statusRecord = null;
          otpLogin = null;
          application = {
            role: record.role,
            profile: record.profile,
            pending: null,
            attempts: {},
            transcript: record.transcript || [],
            phone: record.phone,
            phoneKey: record.phoneKey,
            mode: 'resume'
          };
          resetChatForFlow('Type your answer\u2026');
          addMessage('Let\u2019s pick up your application where you left off \u2014 I\u2019ll only ask what is still missing.', 'from-luiso');
          askNext();
        }

        function updateApplicationDetails(record) {
          statusRecord = null;
          otpLogin = null;
          application = {
            role: record.role,
            profile: record.profile,
            pending: { key: 'review' },
            attempts: {},
            transcript: record.transcript || [],
            phone: record.phone,
            phoneKey: record.phoneKey,
            mode: 'update'
          };
          resetChatForFlow('Edit the form above\u2026');
          addMessage('Here is your profile \u2014 update any detail, then save. Your phone number stays the same: it is how we know this application is yours.', 'from-luiso');
          renderReviewForm();
        }

        /* Applying to host or help is a job interview for the
           position, in conversation. Luiso interviews
           each applicant for the specific role they apply for:
           categories are picked from the full grouped list, then
           each picked category gets its own position question,
           followed by experience, availability and best fit, the
           company questions, a location search that drops the
           actual pin for the company address, venue or service
           area, and current-location permission. It ends with
           a review form holding everything collected, editable
           before submitting. That profile is the applicant's
           waitlist entry, complete and usable at launch. */
        /* The interview brain. It listens first: the applicant
           describes what they do in their own words, the brain
           matches that to Luiso's categories, remembers every
           fact it hears (experience, area, company, inventory,
           availability), and only asks for what is still missing
           and relevant to that person — a solo helper is never
           asked about inventory, an independent is never asked
           for a company address, and anything already answered
           is never asked again. Typed answers work everywhere,
           including on questions that also show tap options;
           vague answers get a clarifying follow-up instead of
           being stored; corrections update the profile; and a
           question asked mid-interview is answered, then the
           interview resumes. It ends with a review form holding
           everything collected, editable before submitting.
           Each of the 32 categories has its own collection
           model — what matters for that job — and the brain
           follows it while letting the person talk freely. */
        var CATEGORY_ALIASES = {
          'Captains': ['yacht captain', 'boat captain', 'captain', 'skipper', 'master mariner', 'run yachts', 'drive boats', 'operate yachts'],
          'Stews & Crew': ['stewardess', 'steward', 'stew', 'deckhand', 'first mate', 'bosun', 'yacht crew', 'boat crew', 'crew member'],
          'Yacht Brokerage': ['yacht brokerage', 'yacht broker', 'charter broker', 'boat broker', 'yacht sales', 'sell yachts', 'charter yachts', 'yacht charters'],
          'Housekeeping': ['housekeeping', 'housekeeper', 'cleaning service', 'clean homes', 'clean villas', 'clean houses', 'cleaner', 'maid', 'turnover cleaning', 'deep cleaning', 'cleaning', 'clean a villa', 'clean a home', 'clean a house'],
          'Private Chefs': ['private chef', 'personal chef', 'chef', 'cook', 'cook for families', 'cook for guests', 'culinary'],
          'Provisioning': ['provisioning', 'provisioner', 'stock yachts', 'stock villas', 'provision yachts', 'yacht supplies', 'villa stocking'],
          'Stay Management': ['stay management', 'property management', 'property manager', 'manage properties', 'manage villas', 'manage homes', 'manage rentals', 'airbnb management', 'vacation rental management', 'look after homes', 'home watch'],
          'Nanny & Childcare': ['nanny', 'babysitter', 'babysitting', 'childcare', 'child care', 'look after children'],
          'Pet Care': ['pet care', 'pet sitter', 'pet sitting', 'dog walker', 'dog walking', 'dog boarding', 'look after pets'],
          'Gyms': ['gym', 'gyms', 'health club', 'fitness studio', 'fitness club'],
          'Massage': ['massage therapist', 'massage therapy', 'masseuse', 'massage'],
          'Yoga Instructor': ['yoga instructor', 'yoga teacher', 'teach yoga', 'yoga'],
          'Personal Trainer': ['personal trainer', 'personal training', 'fitness coach', 'strength coach'],
          'IV Therapy': ['iv therapy', 'iv drip', 'iv drips', 'infusion nurse', 'hydration therapy', 'vitamin drip'],
          'Beauty & Grooming': ['beauty and grooming', 'beauty & grooming', 'makeup artist', 'hair stylist', 'hairstylist', 'barber', 'esthetician', 'nail technician', 'beautician', 'grooming'],
          'Events': ['event planner', 'event producer', 'event production', 'wedding planner', 'party planner', 'plan events', 'produce events', 'plan parties'],
          'DJs': ['disc jockey', 'dj', 'djs'],
          'VIP Hosts': ['vip host', 'vip hosting', 'vip manager', 'vip director', 'vip hostess', 'club host', 'nightlife host', 'table host'],
          'Reservations': ['reservations', 'reservationist', 'book tables', 'book a table', 'table reservation', 'restaurant reservation', 'book restaurants', 'restaurant bookings', 'table bookings', 'dinner reservations'],
          'Access': ['guest list access', 'exclusive access', 'door access', 'get people into clubs', 'club access', 'access'],
          'Private Aviation': ['private aviation', 'private jet', 'jet charter', 'charter flights', 'aviation broker', 'empty legs', 'aircraft charter'],
          'Transportation': ['transportation company', 'transportation', 'airport transfers', 'transfer service', 'shuttle service', 'car fleet', 'fleet of cars', 'rental cars', 'sprinter vans'],
          'Chauffeur \u00B7 on call': ['chauffeur on call', 'chauffeur', 'private driver', 'driver on call', 'driver', 'drive people', 'personal driver'],
          'Photography': ['photographer', 'photography', 'take photos', 'photo shoots'],
          'Videography': ['videographer', 'videography', 'film weddings', 'drone pilot', 'video production'],
          'Real Estate': ['real estate agent', 'real estate broker', 'real estate', 'realtor', 'sell homes', 'sell houses', 'property sales'],
          'Last Minute Deals': ['last minute deals', 'last-minute deals'],
          'Late Night Assistance': ['late night assistance', 'late-night assistance', 'overnight assistance', 'after hours help', 'late night help'],
          'Concierge': ['concierge', 'lifestyle manager', 'lifestyle management'],
          'Personal Shopping': ['personal shopper', 'personal shopping', 'shopping assistant'],
          'Gifts & Flowers': ['gifts and flowers', 'gifts & flowers', 'florist', 'flower delivery', 'gift delivery', 'flowers'],
          'Security': ['security guard', 'bodyguard', 'close protection', 'executive protection', 'security']
        };

        /* Categories that normally sit on the Hosting side — a
           helper naming only these is asked whether they mean to
           host, or to work gigs for a company in that field. */
        var HOST_ONLY_CATEGORIES = ['Gyms', 'Stay Management', 'Yacht Brokerage', 'Private Aviation', 'Real Estate'];
        /* Only these carry inventory, so only these are ever
           asked whether it is their own or through resellers. */
        var INVENTORY_CATEGORIES = ['Yacht Brokerage', 'Stay Management', 'Private Aviation', 'Real Estate', 'Transportation', 'Reservations', 'Access', 'VIP Hosts', 'Last Minute Deals', 'Concierge', 'Events'];
        /* Fixed premises: no live location to share while
           providing, so that question is skipped. */
        var FIXED_CATEGORIES = ['Gyms'];

        /* One focused question per position — the detail a
           traveler would compare when Luiso judges who fits the
           job best. Asked only when the applicant has not already
           covered it in their own words. */
        var DETAIL_QUESTIONS = {
          'Captains': 'As a captain, what are you licensed to run \u2014 what size and type of vessel, and which waters do you know best?',
          'Stews & Crew': 'Which roles do you cover on board, and are you available for day charters, multi-day trips, or both?',
          'Yacht Brokerage': 'Do you handle yacht sales, charters, or both?',
          'Housekeeping': 'What do you clean \u2014 homes, rentals, hotels \u2014 and do you handle same-day turnovers, with your own team or supplies?',
          'Private Chefs': 'What cuisines do you cook, for how many guests, and are there diets you specialize in?',
          'Provisioning': 'What do you provision \u2014 yachts, villas, events \u2014 and how much notice do you need?',
          'Stay Management': 'What properties do you manage \u2014 how many, and what type?',
          'Nanny & Childcare': 'What ages do you care for, and can you stay overnight or travel with a family?',
          'Pet Care': 'Which animals do you look after, and do you offer sitting, walking or boarding \u2014 at the guest\u2019s place or yours?',
          'Gyms': 'What facilities and classes do you offer, and can guests book a day pass or only memberships?',
          'Massage': 'What types of massage do you offer, and do you travel to the guest or work from a studio?',
          'Yoga Instructor': 'What styles of yoga do you teach, private or group, and where?',
          'Personal Trainer': 'What are your specialties, and do you bring equipment or train at a gym?',
          'IV Therapy': 'Are you a licensed medical professional, what treatments do you offer, and do you come to the guest?',
          'Beauty & Grooming': 'What beauty services do you offer, and are you mobile or salon-based?',
          'Events': 'What types of events do you handle, do you plan, produce or both, and how large?',
          'DJs': 'What genres do you play, and do you bring your own equipment?',
          'VIP Hosts': 'Which venues do you work with, and what tables or access can you arrange there?',
          'Reservations': 'Which restaurants or clubs can you book, and do you have direct relationships there?',
          'Access': 'What kind of access can you arrange, and at which venues or events?',
          'Private Aviation': 'Are you an operator or a broker, and what aircraft and routes can you offer?',
          'Transportation': 'What vehicles do you run, how many passengers, and do you do airport transfers, tours, or both?',
          'Chauffeur \u00B7 on call': 'What vehicle do you drive, and what hours are you on call?',
          'Photography': 'What do you shoot \u2014 events, properties, yachts, portraits \u2014 and how fast do you deliver?',
          'Videography': 'What do you film, do you offer drone work, and how fast do you deliver?',
          'Real Estate': 'Do you handle sales, rentals, or both \u2014 and which neighborhoods?',
          'Last Minute Deals': 'What kind of last-minute deals can you offer, and how last-minute can you deliver them?',
          'Late Night Assistance': 'What can you handle overnight, and what hours are you reachable?',
          'Concierge': 'What type of concierge services do you offer?',
          'Personal Shopping': 'What brands or categories do you shop, and can you deliver the same day?',
          'Gifts & Flowers': 'What do you arrange, and can you deliver the same day?',
          'Security': 'Are you licensed, armed or unarmed, and do you offer driving or close protection?'
        };

        /* Signals that a position detail is already covered: two
           or more in what the applicant has said and the brain
           does not ask again. */
        var DETAIL_SIGNALS = {
          'Captains': [/licen[cs]e/, /\b\d+\s*(ft|feet|foot|m\b|met)/, /uscg/, /waters|routes|bahamas|keys|caribbean/],
          'Stews & Crew': [/stew|deck|mate|bosun|interior|exterior/, /day charter|multi-day|overnight|season/],
          'Yacht Brokerage': [/sales|sell/, /charter/],
          'Housekeeping': [/homes|rentals|hotels|villas|apartments/, /turnover|same-day|team|supplies|deep clean/],
          'Private Chefs': [/italian|french|japanese|sushi|mediterranean|mexican|vegan|vegetarian|kosher|cuisine|dinners?|brunch/, /\bup to \d+|\d+\s*guests|diets?|allerg/],
          'Provisioning': [/yachts?|villas?|events?|groceries|drinks|stock/, /notice|same-day|hours|deliver/],
          'Stay Management': [/\d+\s*(properties|villas|homes|units|rentals)/, /villas?|condos?|homes?|apartments?|rentals?/],
          'Nanny & Childcare': [/ages?|toddlers?|infants?|newborn|children/, /overnight|travel|cpr|certified/],
          'Pet Care': [/dogs?|cats?|pets?/, /sitting|walking|boarding|overnight/],
          'Gyms': [/pool|sauna|classes|weights|equipment|courts?/, /day pass|membership|guests?/],
          'Massage': [/deep tissue|swedish|sports|thai|prenatal|hot stone/, /mobile|studio|travel to|come to|licensed/],
          'Yoga Instructor': [/vinyasa|hatha|yin|ashtanga|restorative|hot yoga/, /private|group|studio|beach|home/],
          'Personal Trainer': [/strength|weight loss|boxing|hiit|mobility|athletes?/, /equipment|gym|home|certified|nasm|issa/],
          'IV Therapy': [/nurse|paramedic|licensed|medical/, /hydration|vitamin|nad|recovery|treatments?/],
          'Beauty & Grooming': [/makeup|hair|nails|lashes|brows|facial|barber/, /mobile|salon|groups?|weddings?/],
          'Events': [/weddings?|corporate|birthdays?|parties|festivals?/, /plan|produce|guests?|\d+\s*people/],
          'DJs': [/house|techno|hip-hop|open format|latin|disco|genres?/, /equipment|speakers|controller|venues?|clubs?/],
          'VIP Hosts': [/clubs?|venues?|e11even|liv|story|tables?/, /bottle|access|direct|relationships?/],
          'Reservations': [/restaurants?|clubs?|tables?/, /direct|relationships?|party|guests?/],
          'Access': [/clubs?|events?|guest list|door|entry/, /guaranteed|request|vip|backstage/],
          'Private Aviation': [/operator|broker|jets?|aircraft|empty legs/, /routes?|miami|new york|bahamas|fleet/],
          'Transportation': [/suvs?|sprinters?|vans?|sedans?|fleet|vehicles?/, /airport|transfers?|tours?|passengers?/],
          'Chauffeur \u00B7 on call': [/suv|sedan|escalade|suburban|mercedes|vehicle|car/, /hours|24\/7|nights?|on call|airport/],
          'Photography': [/events?|properties|yachts?|portraits?|weddings?|real estate/, /deliver|turnaround|hours|same-day|edited/],
          'Videography': [/weddings?|events?|yachts?|properties|commercial/, /drone|deliver|turnaround|edited/],
          'Real Estate': [/sales|rentals|buyers|sellers/, /brickell|beach|grove|gables|wynwood|neighborhoods?|licensed/],
          'Last Minute Deals': [/yachts?|stays?|tables?|tickets?|cars?/, /same-day|hours|last-minute|tonight/],
          'Late Night Assistance': [/deliver|rides?|food|errands?|anything/, /overnight|hours|reachable|24\/7/],
          'Concierge': [/tables?|yachts?|stays?|cars?|tickets?|reservations?|access/, /network|direct|source|arrange|relationships?/],
          'Personal Shopping': [/brands?|fashion|luxury|gifts?|categories/, /same-day|deliver|styling/],
          'Gifts & Flowers': [/flowers?|gifts?|arrangements?|occasions?/, /same-day|deliver/],
          'Security': [/licensed|armed|unarmed/, /close protection|driving|executive|events?/]
        };


        /* The follow-up after the detail answer, per position —
           asked only if the applicant has not already covered it.
           This is where the interview goes deeper instead of
           moving to the next preset question. */
        var CATEGORY_FOLLOWUPS = {
          'Captains': { prompt: 'Do you usually run day charters, multi-day trips, or deliveries \u2014 and do you bring crew or work with the boat\u2019s crew?', signals: [/day charter|multi-day|deliveries|crew/] },
          'Stews & Crew': { prompt: 'Are you looking for day work, seasonal placements, or a permanent crew position?', signals: [/day work|seasonal|permanent/] },
          'Yacht Brokerage': { prompt: 'Which inventory do you have access to \u2014 yachts you manage as central agent, or through other companies?', signals: [/central agent|through other|other companies|own listings|managed by us|our fleet/] },
          'Housekeeping': { prompt: 'Do you work alone or with a team, and do you handle laundry and photo reports after each clean?', signals: [/team|alone|laundry|photo report/] },
          'Private Chefs': { prompt: 'Do you bring your own staff and equipment, and do you cook in homes, on yachts, or both?', signals: [/staff|equipment|on yachts|in homes|both/] },
          'Provisioning': { prompt: 'Can you handle special requests \u2014 flowers, alcohol, chef ingredients \u2014 or mainly the staples?', signals: [/special requests|flowers|alcohol|ingredients|staples/] },
          'Stay Management': { prompt: 'Are those your own portfolio, owners\u2019 properties you manage as central agent, or through other companies \u2014 and who handles guest requests day to day?', signals: [/own portfolio|central agent|through other|guest requests/] },
          'Nanny & Childcare': { prompt: 'Do you have first aid or CPR certification, and which languages do you speak with the children?', signals: [/first aid|cpr|certified|languages/] },
          'Pet Care': { prompt: 'Can you stay overnight, give medication, or take a pet to the vet if needed?', signals: [/overnight|medication|vet/] },
          'Gyms': { prompt: 'How do guests access it \u2014 day pass, class booking, membership \u2014 and when are your peak hours?', signals: [/day pass|class booking|membership|peak/] },
          'Massage': { prompt: 'Do you bring your own table and equipment, and do you offer couples sessions?', signals: [/table|equipment|couples/] },
          'Yoga Instructor': { prompt: 'How large are your groups, and do you bring mats or teach at the guest\u2019s place?', signals: [/mats|group size|guest/] },
          'Personal Trainer': { prompt: 'Do you build programs and nutrition plans too, or only the sessions themselves?', signals: [/nutrition|programs|plans/] },
          'IV Therapy': { prompt: 'Who is your medical director, and how far do you travel for treatments?', signals: [/medical director|travel/] },
          'Beauty & Grooming': { prompt: 'Can you handle a group \u2014 a wedding party, for example \u2014 with a team, or is it just you?', signals: [/group|wedding|team/] },
          'Events': { prompt: 'Do you have your own team and vendors, and what size of event do you usually run?', signals: [/team|vendors|guests|people/] },
          'DJs': { prompt: 'Do you bring sound and lighting too, and do you MC or only play?', signals: [/sound|lighting|mc|equipment/] },
          'VIP Hosts': { prompt: 'At which venues are you strongest, and can you confirm a table yourself or does the venue approve it?', signals: [/confirm|venue approves|direct|strongest/] },
          'Reservations': { prompt: 'Which tables are hardest to get that you can still land, and for what party sizes?', signals: [/hard|party|direct relationships/] },
          'Access': { prompt: 'Is the access guaranteed when you arrange it, or is it a request the venue can refuse?', signals: [/guaranteed|request|refuse/] },
          'Private Aviation': { prompt: 'Is the aircraft your own fleet, or do you source it through operators and other brokers?', signals: [/own fleet|operators|other brokers|source/] },
          'Transportation': { prompt: 'Are the vehicles your own fleet, and are the drivers your employees or contractors?', signals: [/own fleet|leased|employees|contractors/] },
          'Chauffeur \u00B7 on call': { prompt: 'Is the vehicle yours, and do you do airport runs and hourly hire or only point to point?', signals: [/my car|my vehicle|airport|hourly/] },
          'Photography': { prompt: 'How do you deliver \u2014 edited gallery, same-day selects \u2014 and do you work with a second shooter?', signals: [/edited|gallery|selects|second shooter/] },
          'Videography': { prompt: 'Do you edit as well as film, and are you licensed for drone work?', signals: [/edit|drone|licensed/] },
          'Real Estate': { prompt: 'Are they your own listings, or do you work through the MLS and other agents \u2014 and do you work with buyers, sellers, or investors?', signals: [/own listings|mls|other agents|buyers|sellers|investors/] },
          'Last Minute Deals': { prompt: 'Where do the deals come from \u2014 your own inventory, or through partners?', signals: [/own inventory|partners|source/] },
          'Late Night Assistance': { prompt: 'What do people usually call you for overnight, and how fast can you be there?', signals: [/usually|respond|minutes|hours/] },
          'Concierge': { prompt: 'Which of those do you handle directly through your own network, and which do you source through partners?', signals: [/directly|own network|partners|source/] },
          'Personal Shopping': { prompt: 'Which stores or brands do you have access to, and do you deliver yourself?', signals: [/stores|brands|deliver/] },
          'Gifts & Flowers': { prompt: 'Is it your own shop or through partners, and how far do you deliver?', signals: [/own shop|partners|deliver/] },
          'Security': { prompt: 'Do you work alone or with a team, and do you provide a vehicle?', signals: [/team|alone|vehicle/] }
        };

        /* The available responses for each position question,
           shown as tappable options in the chat. Tapping is
           always optional — the applicant can type in their own
           words instead, and can pick more than one. */
        var DETAIL_OPTIONS = {
          'Captains': ['Day charters', 'Multi-day trips', 'Deliveries', 'Motor yachts', 'Sailing yachts', 'Bahamas & Florida Keys'],
          'Stews & Crew': ['Interior stewardess', 'Deckhand', 'First mate', 'Bosun', 'Day charters', 'Multi-day trips'],
          'Yacht Brokerage': ['Yacht sales', 'Yacht charters'],
          'Housekeeping': ['Homes & villas', 'Vacation rentals', 'Hotels', 'Same-day turnovers', 'Deep cleaning', 'Own team & supplies'],
          'Private Chefs': ['Italian', 'Mediterranean', 'Japanese / sushi', 'Mexican', 'Vegan / vegetarian', 'Kosher', 'Small dinners', 'Large groups'],
          'Provisioning': ['Yachts', 'Villas', 'Events', 'Groceries & drinks', 'Special requests', 'Same-day delivery'],
          'Stay Management': ['Villas', 'Condos', 'Single-family homes', 'Vacation rentals', '1\u20135 properties', '6\u201320 properties', '20+ properties'],
          'Nanny & Childcare': ['Infants', 'Toddlers', 'School-age children', 'Overnight stays', 'Travel with families', 'CPR certified'],
          'Pet Care': ['Dogs', 'Cats', 'Pet sitting', 'Dog walking', 'Boarding', 'Overnight stays'],
          'Gyms': ['Weights & cardio', 'Classes', 'Pool & sauna', 'Day passes', 'Memberships', 'Personal training'],
          'Massage': ['Deep tissue', 'Swedish', 'Sports', 'Thai', 'Prenatal', 'Mobile \u2014 at the guest\u2019s place', 'Studio'],
          'Yoga Instructor': ['Vinyasa', 'Hatha', 'Yin', 'Restorative', 'Private sessions', 'Group classes'],
          'Personal Trainer': ['Strength', 'Weight loss', 'Boxing', 'HIIT', 'Mobility', 'At the guest\u2019s place', 'At a gym'],
          'IV Therapy': ['Hydration', 'Vitamin drips', 'NAD+', 'Recovery', 'Licensed medical professional', 'At the guest\u2019s place'],
          'Beauty & Grooming': ['Makeup', 'Hair', 'Nails', 'Lashes & brows', 'Facials', 'Barber', 'Mobile', 'Salon-based'],
          'Events': ['Weddings', 'Corporate events', 'Birthdays & parties', 'Festivals', 'Planning', 'Production'],
          'DJs': ['House', 'Techno', 'Hip-hop', 'Latin', 'Open format', 'Own equipment', 'Sound & lighting'],
          'VIP Hosts': ['Tables', 'Access', 'Reservations', 'Guest lists', 'Bottle service'],
          'Reservations': ['Restaurants', 'Clubs', 'Hard-to-get tables', 'Direct relationships', 'Large parties'],
          'Access': ['Clubs', 'Events', 'Guest lists', 'VIP entry', 'Backstage access'],
          'Private Aviation': ['Operator', 'Broker', 'Light jets', 'Midsize jets', 'Heavy jets', 'Empty legs', 'Domestic routes', 'International routes'],
          'Transportation': ['SUVs', 'Sprinter vans', 'Sedans', 'Airport transfers', 'Tours', 'Hourly hire'],
          'Chauffeur \u00B7 on call': ['SUV', 'Sedan', 'Airport runs', 'Hourly hire', 'Point to point', 'On call at night'],
          'Photography': ['Events', 'Properties', 'Yachts', 'Portraits', 'Weddings', 'Same-day selects', 'Edited gallery'],
          'Videography': ['Events', 'Weddings', 'Yachts', 'Properties', 'Commercial', 'Drone work', 'Editing'],
          'Real Estate': ['Sales', 'Rentals', 'Buyers', 'Sellers', 'Investors'],
          'Last Minute Deals': ['Yachts', 'Stays', 'Tables', 'Tickets', 'Cars', 'Same-day deals'],
          'Late Night Assistance': ['Deliveries', 'Rides', 'Food', 'Errands', 'Overnight help'],
          'Concierge': ['Tables & reservations', 'Yachts', 'Stays', 'Cars', 'Tickets', 'Access', 'Events'],
          'Personal Shopping': ['Luxury fashion', 'Gifts', 'Same-day delivery', 'Styling'],
          'Gifts & Flowers': ['Flowers', 'Gifts', 'Same-day delivery', 'Events & occasions', 'Corporate gifts'],
          'Security': ['Licensed', 'Armed', 'Unarmed', 'Close protection', 'Driving', 'Events', 'Team available']
        };
        var FOLLOWUP_OPTIONS = {
          'Captains': ['Day charters', 'Multi-day trips', 'Deliveries', 'Bring my own crew', 'Work with the boat\u2019s crew'],
          'Stews & Crew': ['Day work', 'Seasonal placements', 'Permanent crew position'],
          'Yacht Brokerage': ['Own inventory \u2014 central agent', 'Through other companies', 'A mix of both'],
          'Housekeeping': ['Work alone', 'With a team', 'Laundry included', 'Photo reports'],
          'Private Chefs': ['Own staff', 'Own equipment', 'In homes', 'On yachts'],
          'Provisioning': ['Flowers', 'Alcohol', 'Chef ingredients', 'Staples only'],
          'Stay Management': ['Own portfolio', 'Central agent for owners', 'Through other companies', 'Handle guest requests day to day'],
          'Nanny & Childcare': ['First aid', 'CPR certified', 'Speaks English', 'Speaks Spanish'],
          'Pet Care': ['Overnight stays', 'Medication', 'Vet visits'],
          'Gyms': ['Day pass', 'Class booking', 'Membership', 'Peak mornings', 'Peak evenings'],
          'Massage': ['Own table & equipment', 'Couples sessions', 'Solo sessions'],
          'Yoga Instructor': ['Mats provided', 'At the guest\u2019s place', 'Small groups', 'Large groups'],
          'Personal Trainer': ['Programs', 'Nutrition plans', 'Sessions only'],
          'IV Therapy': ['Medical director', 'Travel to the guest', 'Clinic-based'],
          'Beauty & Grooming': ['Groups / wedding parties', 'With a team', 'Just me'],
          'Events': ['Own team', 'Own vendors', 'Small events', 'Large events'],
          'DJs': ['Sound', 'Lighting', 'MC', 'Play only'],
          'VIP Hosts': ['Confirm tables myself', 'Venue approves', 'Strongest at my venues'],
          'Reservations': ['Hard-to-get tables', 'Large parties', 'Direct relationships'],
          'Access': ['Guaranteed access', 'Request-based access'],
          'Private Aviation': ['Own fleet', 'Through operators', 'Through other brokers', 'A mix of both'],
          'Transportation': ['Own fleet', 'Leased vehicles', 'Employee drivers', 'Contractor drivers'],
          'Chauffeur \u00B7 on call': ['My own vehicle', 'Airport runs', 'Hourly hire', 'Point to point'],
          'Photography': ['Edited gallery', 'Same-day selects', 'Second shooter'],
          'Videography': ['Filming & editing', 'Drone licensed', 'Filming only'],
          'Real Estate': ['Own listings', 'Through the MLS / other agents', 'Buyers', 'Sellers', 'Investors'],
          'Last Minute Deals': ['Own inventory', 'Through partners', 'A mix of both'],
          'Late Night Assistance': ['Deliveries', 'Rides', 'Food', 'Errands', 'Fast response'],
          'Concierge': ['Directly through my network', 'Through partners', 'A mix of both'],
          'Personal Shopping': ['Luxury stores', 'Specific brands', 'Deliver myself'],
          'Gifts & Flowers': ['Own shop', 'Through partners', 'Local delivery', 'Wide delivery area'],
          'Security': ['Work alone', 'With a team', 'Vehicle provided']
        };
        /* Licenses captains and crew hold, as a tappable list. */
        var LICENSE_OPTIONS = {
          captain: ['USCG OUPV (six-pack)', 'USCG Master 25 Ton', 'USCG Master 50 Ton',
            'USCG Master 100 Ton', 'USCG Master 200 Ton', 'Master 500 Ton',
            'Master 1600 Ton', 'Master 3000 Ton', 'Master Unlimited',
            'RYA Yachtmaster Offshore, commercially endorsed',
            'RYA Yachtmaster Ocean, commercially endorsed',
            'MCA OOW (Yachts) under 3,000 GT',
            'MCA Master (Yachts) under 500 GT',
            'MCA Master (Yachts) under 3,000 GT',
            'MCA Master Unlimited (Yachts)'],
          crew: ['STCW Basic Safety Training', 'ENG1 medical certificate',
            'Security Awareness', 'Designated Security Duties',
            'Food Hygiene Level 2', 'WSET Level 2 wine', 'Silver Service',
            'Crowd Management', 'Valid passport', 'Seaman\u2019s Book']
        };
        var DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        var HOUR_OPTIONS = ['24/7', '9 AM\u20135 PM', '9 AM\u20139 PM', 'Mornings',
          'Afternoons', 'Evenings / nights', 'By appointment / on call'];

        var KNOWN_AREAS = [
          'Miami Beach', 'South Beach', 'Brickell', 'Downtown Miami', 'Wynwood',
          'Coconut Grove', 'Coral Gables', 'Key Biscayne', 'Bal Harbour',
          'Sunny Isles', 'Aventura', 'Fort Lauderdale', 'Palm Beach',
          'Boca Raton', 'Orlando', 'Tampa', 'Naples', 'Key West', 'the Bahamas',
          'Bahamas', 'the Caribbean', 'New York', 'Los Angeles', 'Las Vegas',
          'Aspen', 'Tulum', 'Ibiza', 'Mykonos', 'South Florida', 'Florida Keys', 'Miami-Dade', 'Broward', 'Miami'
        ];
        var LANGUAGES = ['English', 'Spanish', 'Portuguese', 'French', 'Italian', 'German', 'Russian', 'Hebrew', 'Arabic', 'Mandarin'];

        function normText(text) {
          var out = String(text || '').toLowerCase();
          if (out.normalize) {
            out = out.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          }
          return out.replace(/[\u2019]/g, "'").replace(/[^a-z0-9'/]+/g, ' ')
            .replace(/\s+/g, ' ').trim();
        }

        function phraseIndex(norm, phrase) {
          var padded = ' ' + norm + ' ';
          var at = padded.indexOf(' ' + normText(phrase) + ' ');
          return at === -1 ? -1 : at;
        }

        function hasPhrase(norm, phrases) {
          for (var i = 0; i < phrases.length; i += 1) {
            if (phraseIndex(norm, phrases[i]) !== -1) return true;
          }
          return false;
        }

        /* Match free text to Luiso categories. A category named
           under a negation ("not a broker, I'm the captain") is
           not counted, and generic words do not invent extra
           categories next to a specific one. */
        function detectCategories(text) {
          var found = [];
          var clauses = String(text || '').split(/[,;]|\bbut\b/i);
          clauses.forEach(function (clauseText, clauseIndex) {
            var norm = normText(clauseText);
            Object.keys(CATEGORY_ALIASES).forEach(function (category) {
              var aliases = CATEGORY_ALIASES[category].slice().sort(function (a, b) {
                return b.length - a.length;
              });
              for (var i = 0; i < aliases.length; i += 1) {
                var at = phraseIndex(norm, aliases[i]);
                if (at === -1) continue;
                var before = norm.slice(Math.max(0, at - 42), at);
                if (/\b(not|no|never|don't|do not|isn't|aren't|without)\b/.test(before)) continue;
                found.push({ category: category, at: clauseIndex * 1000 + at, alias: aliases[i] });
                break;
              }
            });
          });
          found.sort(function (a, b) { return a.at - b.at; });
          var categories = [];
          found.forEach(function (item) {
            if (categories.indexOf(item.category) === -1) categories.push(item.category);
          });
          return categories;
        }

        /* Days and hours of operation: which days of the week
           and what hours the applicant operates or is available.
           Heard in their own words when volunteered, otherwise
           asked with tappable days and hours. */
        function tapOptions(labels) {
          return (labels || []).map(function (label) {
            return { value: label, label: label };
          });
        }
        function multiQuestion(groups, heading) {
          return { heading: heading || 'Tap all that apply \u2014 or type your own answer below.',
            groups: groups };
        }
        function parseOperatingDays(text, pendingKey) {
          var norm = normText(text);
          var all = DAY_NAMES.slice();
          if (hasPhrase(norm, ['every day', 'everyday', 'daily', '7 days a week',
              'seven days a week', 'all week', 'all 7 days'])) return all;
          var days = [];
          function addDay(day) { if (days.indexOf(day) === -1) days.push(day); }
          if (hasPhrase(norm, ['weekdays', 'week days', 'monday to friday', 'mon to fri'])) {
            DAY_NAMES.slice(0, 5).forEach(addDay);
          }
          if (hasPhrase(norm, ['weekends', 'weekend', 'saturday and sunday'])) {
            addDay('Saturday'); addDay('Sunday');
          }
          var aliases = { monday: 'Monday', mon: 'Monday', tuesday: 'Tuesday', tue: 'Tuesday',
            tues: 'Tuesday', wednesday: 'Wednesday', wed: 'Wednesday', thursday: 'Thursday',
            thu: 'Thursday', thur: 'Thursday', thurs: 'Thursday', friday: 'Friday', fri: 'Friday',
            saturday: 'Saturday', sat: 'Saturday', sunday: 'Sunday', sun: 'Sunday' };
          var range = norm.match(/\b(monday|mon|tuesday|tue|tues|wednesday|wed|thursday|thu|thur|thurs|friday|fri|saturday|sat|sunday|sun)\s+(?:to|through|thru)\s+(monday|mon|tuesday|tue|tues|wednesday|wed|thursday|thu|thur|thurs|friday|fri|saturday|sat|sunday|sun)\b/);
          if (range) {
            var from = DAY_NAMES.indexOf(aliases[range[1]]);
            var to = DAY_NAMES.indexOf(aliases[range[2]]);
            if (from !== -1 && to !== -1) {
              var i = from;
              for (var step = 0; step < 7; step += 1) {
                addDay(DAY_NAMES[i]);
                if (i === to) break;
                i = (i + 1) % 7;
              }
            }
          }
          var context = pendingKey === 'operatingSchedule' || pendingKey === 'availability' ||
            /\b(work|working|operate|operating|open|available|availability|host|hosting|nights?|days?|usually|schedule|hours)\b/.test(norm);
          if (context) {
            DAY_NAMES.forEach(function (day) {
              if (phraseIndex(norm, day) !== -1) addDay(day);
            });
          }
          return DAY_NAMES.filter(function (day) { return days.indexOf(day) !== -1; });
        }
        function parseOperatingHours(text, pendingKey) {
          var norm = normText(text);
          if (hasPhrase(norm, ['24/7', '24 7', 'around the clock', '24 hours'])) return '24/7';
          var context = pendingKey === 'operatingSchedule' || pendingKey === 'availability' ||
            /\b(hours|open|operate|operating|work|working|available|schedule|reachable)\b/.test(norm);
          var range = String(text || '').match(/\b(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*(?:-|–|—|to)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\b(?!\s*(?:years|yrs|guests|people|properties))/i);
          if (range && (context || /\b(am|pm)\b/i.test(range[0]))) {
            return range[1].replace(/\s+/g, ' ').trim().toUpperCase() + '\u2013' +
              range[2].replace(/\s+/g, ' ').trim().toUpperCase();
          }
          if (hasPhrase(norm, ['by appointment'])) return 'By appointment / on call';
          if (hasPhrase(norm, ['on call'])) return 'By appointment / on call';
          if (!context) return null;
          if (hasPhrase(norm, ['business hours'])) return 'Business hours';
          var parts = [];
          if (hasPhrase(norm, ['mornings', 'morning'])) parts.push('Mornings');
          if (hasPhrase(norm, ['afternoons', 'afternoon'])) parts.push('Afternoons');
          if (hasPhrase(norm, ['evenings', 'evening', 'nights', 'night', 'overnight'])) {
            parts.push('Evenings / nights');
          }
          return parts.length ? parts.join(', ') : null;
        }
        function formatOperatingDays(days) {
          var ordered = DAY_NAMES.filter(function (day) {
            return (days || []).indexOf(day) !== -1;
          });
          if (!ordered.length) return '';
          if (ordered.length === 7) return 'Every day';
          if (ordered.join(',') === DAY_NAMES.slice(0, 5).join(',')) return 'Monday\u2013Friday';
          if (ordered.join(',') === 'Saturday,Sunday') return 'Weekends';
          var runs = [];
          var start = ordered[0];
          var prev = ordered[0];
          for (var i = 1; i <= ordered.length; i += 1) {
            var day = ordered[i];
            if (day && DAY_NAMES.indexOf(day) === DAY_NAMES.indexOf(prev) + 1) {
              prev = day;
              continue;
            }
            runs.push(start === prev ? start : start + '\u2013' + prev);
            start = day; prev = day;
          }
          return runs.join(', ');
        }
        function formatOperatingSchedule(profile) {
          var days = formatOperatingDays(profile.operatingDays);
          var hours = cleanCollected(profile.operatingHours);
          return [days, hours].filter(Boolean).join(', ');
        }
        function operatingScheduleQuestion(profile, prompt) {
          var known = formatOperatingSchedule(profile);
          return { key: 'operatingSchedule',
            prompt: prompt + (known ? '\nI have ' + known + ' so far \u2014 tap to confirm or correct it, or type your days and hours.' : ''),
            multi: multiQuestion([
              { id: 'days', label: 'Days of the week',
                options: [{ value: '__every_day__', label: 'Every day' }].concat(tapOptions(DAY_NAMES)) },
              { id: 'hours', label: 'Hours of operation', options: tapOptions(HOUR_OPTIONS) }
            ], 'Tap your days and your hours \u2014 or type them below, for example \u201CMonday to Friday, 9 AM\u20135 PM\u201D.'),
            requireEachGroup: true };
        }

        function emptyProfile() {
          return {
            fullName: null, partialName: null, homeCity: null, homeZip: null, homeZipSkipped: false,
            categories: [], categoriesConfirmed: false, primary: null,
            detail: {}, followUp: {}, roleFitChecked: false,
            experienceYears: null, experienceNote: null,
            area: null, travel: null, availability: null,
            operatingDays: [], operatingHours: null, operatingScheduleDeferred: false,
            relationship: null, company: null, companySkipped: false, companyFunction: null,
            venue: null, venues: [], venuesComplete: false, awaitingMoreVenues: false,
            venueCity: null, vipHandle: null, vipExtraDone: false,
            authority: null, inventory: null,
            address: null, addressConfirmed: false, addressDeferred: false,
            addressPin: null, servicePins: [],
            website: null, email: null, phone: null, whatsapp: null,
            phoneDeferred: false, emailDeferred: false, whatsappDeferred: false,
            locationPermission: null, strengths: null,
            languages: [], credentials: [], licenses: [], licenseNote: null,
            photoName: null, photoUrl: null, serviceDetails: null,
            licensesDone: false, notes: [], toVerify: [],
            allText: ''
          };
        }

        var WORD_NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30 };

        function looksLikeAddress(text) {
          return /\b\d{1,6}\s+[A-Za-z0-9.'-]+(?:\s+[A-Za-z0-9.'-]+){0,4}\s+(st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|ln|lane|ct|court|hwy|highway|way|ter|terrace|pl|place)\b/i.test(text) ||
            /\b\d{5}(?:-\d{4})?\b/.test(text);
        }

        function addressMissing(text) {
          var missing = [];
          if (!/\b\d{1,6}\s+\S+/.test(text)) missing.push('the street number and street');
          if (!/,\s*[A-Za-z .'-]+/.test(text) && !/\b(Miami|Beach|Brickell|Gables|Grove|Wynwood|Aventura|Lauderdale|Orlando|Tampa|Naples)\b/i.test(text)) {
            missing.push('the city');
          }
          if (!/\b\d{5}(?:-\d{4})?\b/.test(text) && !/\b(FL|Florida|NY|New York|CA|California|TX|Texas|NV|Nevada|CO|Colorado)\b/.test(text)) {
            missing.push('the state or ZIP');
          }
          return missing;
        }

        /* A VIP host is a person who works at a venue — tables,
           access, reservations, guest lists — not a company with
           inventory. Their interview is short: venue, what they
           handle, where they are based, availability, and one
           optional anything-else. No company address, no
           inventory, no owner-style questions. */
        function isVipHostPath(profile) {
          if (profile.categories.indexOf('VIP Hosts') === -1) return false;
          if (profile.primary === 'VIP Hosts') return true;
          return profile.categories.every(function (category) {
            return ['VIP Hosts', 'Reservations', 'Access'].indexOf(category) !== -1;
          });
        }

        function cleanVenueName(raw, profile) {
          var venue = String(raw || '')
            .replace(/^(the\s+)?(venue|club|place)\s+(is\s+)?/i, '')
            .replace(/^(i\s+)?(work|works|working)\s+(at|for)\s+/i, '')
            .replace(/\s+(handling|where|and i|i handle).*$/i, '')
            .trim().replace(/[.,;]+$/, '');
          var inCity = venue.match(/^(.+?)\s+in\s+(.+)$/i);
          if (inCity) {
            var cityNorm = normText(inCity[2]);
            for (var i = 0; i < KNOWN_AREAS.length; i += 1) {
              if (phraseIndex(cityNorm, KNOWN_AREAS[i]) !== -1) {
                profile.venueCity = KNOWN_AREAS[i];
                venue = inCity[1].trim();
                break;
              }
            }
          }
          return venue.slice(0, 80);
        }

        /* A VIP host may host at one venue or many — collect
           every venue they name. */
        function parseVenueList(raw, profile) {
          var text = String(raw || '')
            .replace(/^\s*(yes|yeah|yep)[,\s]+/i, '')
            .replace(/^(i\s+)?(also\s+)?(host|work|works|working)\s+(at|for)\s+/i, '')
            .replace(/^also\s+/i, '')
            .replace(/^(the\s+)?venues?\s+(are|is)\s+/i, '');
          var venues = [];
          text.split(/[,;]|\s+and\s+/i).forEach(function (part) {
            var venue = cleanVenueName(part, profile)
              .replace(/^(also|at)\s+/i, '').trim();
            if (!venue || venue.length < 2 || vague(venue)) return;
            if (/^(just this one|just these|only this one|no|none|that'?s it|that is it|other venues too|other venues|yes|more|several|a few|also|multiple)$/i.test(venue)) return;
            if (KNOWN_AREAS.indexOf(venue) !== -1) return;
            if (venues.indexOf(venue) === -1) venues.push(venue);
          });
          return venues;
        }

        function addVenues(profile, venues) {
          var added = [];
          venues.forEach(function (venue) {
            var known = profile.venues.some(function (existing) {
              return normText(existing) === normText(venue);
            });
            if (!known) {
              profile.venues.push(venue);
              added.push(venue);
            }
          });
          if (profile.venues.length) profile.venue = profile.venues[0];
          return added;
        }

        /* Licenses required to work on yachts. The brain hears
           them in the applicant's own words and collects the
           canonical list for the waitlist profile. */
        function extractLicenses(text) {
          var norm = normText(text);
          var found = [];
          function add(license) {
            if (found.indexOf(license) === -1) found.push(license);
          }
          if (/\b(oupv|six pack|six-pack|operator of uninspected passenger vessel)\b/.test(norm)) {
            add('USCG OUPV (six-pack)');
          }
          var yachtmaster = norm.match(/\byachtmaster\s+(offshore|ocean)\b/);
          if (yachtmaster) {
            add('RYA Yachtmaster ' + yachtmaster[1].replace(/^\w/, function (c) { return c.toUpperCase(); }) +
              (/commercially endorsed/.test(norm) ? ', commercially endorsed' : ''));
          } else if (/\byachtmaster\b/.test(norm)) {
            add('RYA Yachtmaster' + (/commercially endorsed/.test(norm) ? ', commercially endorsed' : ''));
          }
          if (/\bmca oow\b|\bofficer of the watch\b/.test(norm)) add('MCA OOW (Yachts)');
          var mcaMaster = false;
          if (/\bmca master unlimited\b/.test(norm)) {
            add('MCA Master Unlimited (Yachts)'); mcaMaster = true;
          } else if (/\bmca master\b[^.]*\b3,?000\s*gt\b/.test(norm)) {
            add('MCA Master (Yachts) under 3,000 GT'); mcaMaster = true;
          } else if (/\bmca master\b[^.]*\b500\s*gt\b/.test(norm)) {
            add('MCA Master (Yachts) under 500 GT'); mcaMaster = true;
          } else if (/\bmca master\b/.test(norm)) {
            add('MCA Master (Yachts)'); mcaMaster = true;
          }
          if (!mcaMaster && /\bmaster unlimited\b/.test(norm)) add('Master Unlimited');
          var masterTon = norm.match(/\bmaster\s+(25|50|100|200|500|1600|3000)\s*(ton|tons)\b/);
          if (masterTon && !mcaMaster) add('USCG Master ' + masterTon[1] + ' Ton');
          if (/\bstcw\b|\bbasic safety training\b/.test(norm)) add('STCW Basic Safety Training');
          if (/\beng\s?1\b/.test(norm)) add('ENG1 medical certificate');
          if (/\bsecurity awareness\b/.test(norm)) add('Security Awareness');
          if (/\bdesignated security duties\b|\bdsd\b/.test(norm)) add('Designated Security Duties');
          if (/\bfood hygiene\b/.test(norm)) {
            add(/food hygiene level 2/.test(norm) ? 'Food Hygiene Level 2' : 'Food Hygiene');
          }
          if (/\bwset\b/.test(norm)) {
            add(/wset level 2/.test(norm) ? 'WSET Level 2 wine' : 'WSET');
          }
          if (/\bsilver service\b/.test(norm)) add('Silver Service');
          if (/\bcrowd management\b/.test(norm)) add('Crowd Management');
          if (/\bseaman'?s book\b|\bseamans book\b|\bdischarge book\b/.test(norm)) add("Seaman's Book");
          if (/\bvalid passport\b|\bpassport\b/.test(norm)) add('Valid passport');
          return found;
        }

        function licensePrompt(profile) {
          var captain = profile.categories.indexOf('Captains') !== -1;
          var heard = profile.licenses.length ?
            ' I have ' + profile.licenses.join(', ') + ' so far \u2014 add any others.' : '';
          return (captain ?
            'Which licenses do you hold? Tap every captain license and crew certificate that applies, or type them in your own words.' :
            'Which licenses and certificates do you hold? Tap every one that applies, or type them in your own words.') + heard;
        }
        /* Hear everything in an answer, not just the part the
           current question asked for. Returns short labels for
           what was learned, so Luiso can show it understood. */
        function extractFacts(text, pendingKey) {
          var profile = application.profile;
          var norm = normText(text);
          var learned = [];
          function learn(label) {
            if (learned.indexOf(label) === -1) learned.push(label);
          }

          if (!profile.fullName) {
            var nameMatch = text.match(/(?:my name is|my name's|name is|i am|i'm|this is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})\b/i) ||
              (pendingKey === 'functions' ? text.match(/^([A-Z][a-z]+\s+[A-Z][a-z]+)\s*[,\u2014-]/) : null);
            if (nameMatch && !/\b(Miami|Beach|Brickell|Yacht|Private|Chef|Captain)\b/.test(nameMatch[1])) {
              profile.fullName = nameMatch[1].trim();
              learn(profile.fullName);
            }
          }

          if (!profile.homeCity && /\b(live in|live at|home is in|based at home)\b/.test(norm)) {
            for (var h = 0; h < KNOWN_AREAS.length; h += 1) {
              if (phraseIndex(norm, KNOWN_AREAS[h]) !== -1) {
                profile.homeCity = KNOWN_AREAS[h];
                break;
              }
            }
          }
          if (!profile.homeZip && (pendingKey === 'home' || pendingKey === 'homeZip' || pendingKey === 'vipHome' ||
              /\b(live in|live at|home is in)\b/.test(norm))) {
            var zipMatch = text.match(/\b\d{5}(?:-\d{4})?\b/);
            if (zipMatch) profile.homeZip = zipMatch[0];
          }

          var years = norm.match(/\b(\d{1,2})\s*(?:\+|plus)?\s*years?\b/);
          var wordYears = norm.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty)\s+years?\b/);
          var since = norm.match(/\bsince\s+(19|20)(\d{2})\b/);
          if (!profile.experienceYears && (years || wordYears)) {
            profile.experienceYears = years ? parseInt(years[1], 10) : WORD_NUMBERS[wordYears[1]];
            learn(profile.experienceYears + ' years of experience');
          } else if (!profile.experienceYears && since) {
            var span = new Date().getFullYear() - parseInt(since[1] + since[2], 10);
            if (span > 0 && span < 70) {
              profile.experienceYears = span;
              learn('doing this since ' + since[1] + since[2]);
            }
          }

          if (!profile.area || pendingKey === 'area' || /\b(actually|change|correction)\b/.test(norm)) {
            var areaCandidates = [];
            KNOWN_AREAS.forEach(function (knownArea) {
              var areaAt = phraseIndex(norm, knownArea);
              if (areaAt === -1) return;
              var around = norm.slice(Math.max(0, areaAt - 34), areaAt + knownArea.length + 10);
              if (pendingKey === 'area' || pendingKey === 'functions' || pendingKey === 'confirmCategories' ||
                  /\b(based|cover|serve|work|operate|located|from|in|around|near|now)\b/.test(around)) {
                areaCandidates.push({ area: knownArea, at: areaAt });
              }
            });
            areaCandidates.sort(function (x, y) {
              return x.at - y.at || x.area.length - y.area.length;
            });
            var chosenArea = areaCandidates[areaCandidates.length - 1];
            if (chosenArea && profile.area !== chosenArea.area) {
              profile.area = chosenArea.area;
              learn('based around ' + chosenArea.area);
            }
          }
          if (!profile.travel) {
            if (hasPhrase(norm, ['only in', 'stay local', "don't travel", 'do not travel', 'no travel']) || (pendingKey === 'area' && /\bonly\b/.test(norm))) {
              profile.travel = 'just locally';
            } else if (hasPhrase(norm, ['travel anywhere', 'willing to travel', 'travel for work', 'anywhere'])) {
              profile.travel = 'serves other cities too';
            } else {
              var radius = norm.match(/\bwithin\s+(\d{1,3})\s*(miles|mi|km)\b/);
              if (radius) profile.travel = 'within ' + radius[1] + ' ' + radius[2];
            }
          }

          /* Venue facts, heard in the applicant's own words:
             "VIP manager at Club E11even, handling tables". */
          var vipContext = pendingKey === 'vipVenue' || pendingKey === 'vipHandle' ||
            profile.categories.indexOf('VIP Hosts') !== -1 ||
            detectCategories(text).indexOf('VIP Hosts') !== -1;
          if (vipContext && !profile.companyFunction) {
            var vipTitle = norm.match(/\bvip (manager|director|host)\b/);
            if (vipTitle) {
              profile.companyFunction = 'VIP ' +
                vipTitle[1].replace(/^\w/, function (c) { return c.toUpperCase(); });
            }
          }
          if (vipContext && pendingKey !== 'vipOtherVenues' && pendingKey !== 'vipMoreVenues') {
            var venueMatch = text.match(/(?:vip (?:host|manager|director)|host|manager)\s+at\s+([^;.]+)/i) ||
              text.match(/(?:work|works|working)\s+(?:at|for)\s+([^;.]+)/i) ||
              text.match(/\bvenues?\s+(?:are|is)\s+([^;.]+)/i) ||
              (pendingKey === 'vipVenue' ? [null, text] : null);
            if (venueMatch) {
              var addedVenues = addVenues(profile, parseVenueList(venueMatch[1], profile));
              if (addedVenues.length) learn(addedVenues.join(', '));
              if (profile.venues.length &&
                  /\b(only|just)\s+(host\s+)?at\b|\bjust this one\b|\bone venue only\b/.test(norm)) {
                profile.venuesComplete = true;
              }
            }
          }
          if (vipContext && !profile.vipHandle &&
              /\b(tables?|reservations?|access|guest list|bottles?|entry|door)\b/.test(norm) &&
              (pendingKey === 'vipHandle' || /\b(handle|handling|arrange|book|manage|run)\b/.test(norm))) {
            var handleSentence = text.split(/[.!?]\s+/).filter(function (sentence) {
              return /\b(tables?|reservations?|access|guest list|bottles?)\b/i.test(sentence);
            })[0] || text;
            profile.vipHandle = handleSentence.trim().slice(0, 220);
            profile.detail['VIP Hosts'] = profile.vipHandle;
          }
          if (vipContext && !profile.authority) {
            if (hasPhrase(norm, ['confirm a table myself', 'confirm tables myself', 'confirm myself', 'i can confirm', 'confirm it myself'])) {
              profile.authority = 'can confirm directly';
            } else if (hasPhrase(norm, ['venue approves', 'venue has to approve', 'manager approves', 'needs approval'])) {
              profile.authority = 'needs approval to confirm';
            }
          }

          if (!profile.relationship || pendingKey === 'relationship') {
            if (hasPhrase(norm, ['work for a company', 'work for', 'employed by', 'employee', 'my employer', 'company employee'])) {
              if (profile.relationship !== 'company') { profile.relationship = 'company'; learn('works for a company'); }
            } else if (hasPhrase(norm, ['both', 'freelance for companies', 'contract for'])) {
              if (pendingKey === 'relationship') profile.relationship = 'both';
            } else if (hasPhrase(norm, ["i'm the owner", 'i am the owner', 'owner', 'founder', 'my own business', 'my business', 'my company', 'independent', 'self employed', 'self-employed', 'freelance', 'freelancer', 'solo', 'on my own', 'own my'])) {
              if (profile.relationship !== 'owner') { profile.relationship = 'owner'; learn('independent / owner'); }
            }
          }

          if (!profile.company) {
            var companyMatch = text.match(/(?:work for|employed by|company is|business is|called|named|founder of|co-founder of|ceo of|owner of|i run|we run|i own|we own|i operate|we operate)\s+([A-Z][\w&.'\u2019-]*(?:\s+(?:[A-Z][\w&.'\u2019-]*|&|and)){0,4})/);
            if (companyMatch) {
              profile.company = companyMatch[1].replace(/\s+(in|and|based)$/i, '').trim();
              learn(profile.company);
            }
          }

          if (!profile.companyFunction &&
              (pendingKey === 'companyFunction' ||
               /\b(function is|role is|ceo of|founder of|co-founder of|owner of|director of)\b/.test(norm) ||
               /\b(i'm|i am|as)\s+(a|an|the)?\s*(ceo|co-founder|founder|owner|charter broker|broker|operations manager|general manager|property manager|vip manager|manager|director)\b/.test(norm))) {
            var titleMatch = norm.match(/\b(ceo|co-founder|founder|owner-operator|owner|managing director|director|charter broker|broker|operations manager|general manager|property manager|vip manager|manager|sales director|head of operations)\b/);
            if (titleMatch) {
              profile.companyFunction = titleMatch[1].replace(/\b\w/g, function (c) { return c.toUpperCase(); });
              if (/ceo|founder|director|owner/.test(titleMatch[1])) {
                profile.authority = 'can confirm directly';
              }
            }
          }

          if (!profile.authority && (pendingKey === 'authority' || profile.relationship === 'company' || profile.relationship === 'both')) {
            if (hasPhrase(norm, ['i can confirm', 'confirm bookings myself', 'confirm myself', 'direct bookings', 'accept bookings', 'i decide', 'no approval'])) {
              profile.authority = 'can confirm directly';
            } else if (hasPhrase(norm, ['manager approves', 'need approval', 'needs approval', 'my manager', 'owner approves', 'someone else approves'])) {
              profile.authority = 'needs approval to confirm';
            } else if (hasPhrase(norm, ['reseller', 'resell'])) {
              profile.authority = 'reseller';
            }
          }

          if (!profile.inventory && (pendingKey === 'inventory' ||
              intersects(profile.categories, INVENTORY_CATEGORIES) ||
              intersects(detectCategories(text), INVENTORY_CATEGORIES) ||
              /\b(central agent|own inventory|through other companies|through resellers)\b/.test(norm))) {
            var own = hasPhrase(norm, ['own inventory', 'my own inventory', 'central agent', 'central agents', 'exclusive listings', 'own portfolio', 'our own listings', 'my fleet', 'our fleet', 'my properties', 'our properties', 'my yachts', 'our yachts', 'direct inventory', 'own listings', 'i own', 'we own']);
            var through = hasPhrase(norm, ['through other resellers', 'through resellers', 'through partners', 'other brokers', 'third party', 'third-party', 'source from', 'through other companies', 'access through', 'through operators', 'through the mls']);
            if (own && through) profile.inventory = 'a mix of own and partner inventory';
            else if (own) profile.inventory = 'own inventory, as central agent';
            else if (through) profile.inventory = 'through other companies / partners';
          }

          /* Days and hours of operation, heard whenever the
             applicant volunteers them. */
          var heardDays = parseOperatingDays(text, pendingKey);
          if (heardDays.length) {
            heardDays.forEach(function (day) {
              if (profile.operatingDays.indexOf(day) === -1) profile.operatingDays.push(day);
            });
            profile.operatingDays = DAY_NAMES.filter(function (day) {
              return profile.operatingDays.indexOf(day) !== -1;
            });
          }
          var heardHours = parseOperatingHours(text, pendingKey);
          if (heardHours && profile.operatingHours !== heardHours) {
            profile.operatingHours = profile.operatingHours ?
              profile.operatingHours + '; ' + heardHours : heardHours;
          }
          if ((heardDays.length || heardHours) && profile.operatingDays.length &&
              profile.operatingHours) {
            learn(formatOperatingSchedule(profile));
          }

          if (!profile.availability) {
            var availability = [];
            if (hasPhrase(norm, ['24/7', '24 7', 'around the clock', 'anytime', 'all day every day'])) availability.push('reachable 24/7');
            if (hasPhrase(norm, ['same day', 'same-day'])) availability.push('same-day');
            var respond = norm.match(/\b(?:respond|reply|answer|available|there)\s+(?:in|within)\s+(\d{1,3})\s*(minutes|mins|hours|hrs)\b/) ||
              norm.match(/\bwithin\s+(\d{1,3})\s*(minutes|mins|hours|hrs)\b/);
            if (respond) availability.push('responds within ' + respond[1] + ' ' + respond[2]);
            var notice = norm.match(/\b(\d{1,3})\s*(hours|hrs|days)\s*(?:of\s+)?notice\b/);
            if (notice) availability.push('needs ' + notice[1] + ' ' + notice[2] + ' notice');
            if (availability.length) {
              profile.availability = availability.join(', ');
              learn(profile.availability);
            }
          }

          LANGUAGES.forEach(function (language) {
            if (phraseIndex(norm, language) !== -1 &&
                /\b(speak|speaks|fluent|bilingual|language|languages)\b/.test(norm) &&
                profile.languages.indexOf(language) === -1) {
              profile.languages.push(language);
            }
          });
          extractLicenses(text).forEach(function (license) {
            if (profile.licenses.indexOf(license) === -1) {
              profile.licenses.push(license);
              learn(license);
            }
          });
          ['licensed', 'certified', 'insured', 'CPR certified', 'USCG licensed'].forEach(function (credential) {
            if (phraseIndex(norm, credential) !== -1 &&
                profile.credentials.indexOf(credential) === -1) {
              profile.credentials.push(credential);
            }
          });

          /* Contact details and a website, if volunteered, go
             on the review form at the end — the interview never
             has to ask for them separately. */
          if (!profile.email) {
            var emailMatch = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
            if (emailMatch) { profile.email = emailMatch[0]; learn('your email'); }
          }
          if (!profile.phone) {
            var phoneMatch = text.match(/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/);
            if (phoneMatch) { profile.phone = phoneMatch[0]; learn('your phone number'); }
          }
          if (profile.whatsapp === null && /\bwhatsapp\b/.test(norm)) {
            if (/\b(not on whatsapp|no whatsapp|don'?t use whatsapp|do not use whatsapp|isn'?t on whatsapp)\b/.test(norm)) {
              profile.whatsapp = false;
            } else if (/\b(on whatsapp|whatsapp me|use whatsapp|using whatsapp|reach me on whatsapp)\b/.test(norm)) {
              profile.whatsapp = true;
              learn('WhatsApp');
            }
          }
          if (!profile.website) {
            var websiteMatch = text.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '')
              .match(/\b(?:https?:\/\/|www\.)[^\s,;]+|\b[a-z0-9-]+\.(?:com|net|org|io|co|ai|app|us|biz)(?:\/[^\s,;]*)?/i);
            if (websiteMatch) {
              profile.website = websiteMatch[0].replace(/[.)]+$/, '');
              learn('your website');
            }
          }

          /* An exact address is only ever the company's. A home
             address shared in conversation is never stored —
             city and zip are enough to pin where they live. */
          if (!profile.address && looksLikeAddress(text) &&
              (pendingKey === 'address' || /\b(office|company address|located at)\b/.test(norm))) {
            profile.address = text.trim();
            profile.addressPin = null;
            profile.addressConfirmed = false;
          }
          return learned;
        }

        function detailCovered(category) {
          if (category === 'Yacht Brokerage' &&
              /\b(sales|sell|selling|charter|charters)\b/.test(application.profile.allText)) return true;
          var signals = DETAIL_SIGNALS[category] || [];
          var hits = 0;
          signals.forEach(function (signal) {
            if (signal.test(application.profile.allText)) hits += 1;
          });
          return hits >= 2;
        }

        function detailSentence(category) {
          var sentences = application.transcript.join('. ').split(/[.!?]\s+/);
          var aliases = CATEGORY_ALIASES[category] || [];
          for (var i = 0; i < sentences.length; i += 1) {
            var norm = normText(sentences[i]);
            if (hasPhrase(norm, aliases) && sentences[i].trim().split(/\s+/).length >= 5) {
              return sentences[i].trim().slice(0, 180);
            }
          }
          return null;
        }

        function intersects(list, other) {
          return list.some(function (item) { return other.indexOf(item) !== -1; });
        }

        function followUpCovered(category) {
          var profile = application.profile;
          if (profile.inventory && INVENTORY_CATEGORIES.indexOf(category) !== -1) return true;
          var followUp = CATEGORY_FOLLOWUPS[category];
          if (!followUp) return true;
          return followUp.signals.some(function (signal) {
            return signal.test(profile.allText);
          });
        }

        function inventoryPrompt(profile) {
          var main = profile.primary || profile.categories[0];
          if (main === 'Yacht Brokerage') {
            return 'Which inventory do you have access to \u2014 yachts you manage as central agent, or through other companies?';
          }
          if (main === 'Stay Management') {
            return 'Are the properties your own portfolio, owners\u2019 properties you manage as central agent, or through other companies?';
          }
          if (main === 'Private Aviation') {
            return 'Is the aircraft your own fleet, or do you source it through operators and other brokers?';
          }
          if (main === 'Real Estate') {
            return 'Are they your own listings, or do you work through the MLS and other agents?';
          }
          if (main === 'Concierge') {
            return 'Which services do you handle directly through your own network, and which do you source through partners?';
          }
          return 'Is what you offer your own inventory as central agent, or do you work through other companies and partners?';
        }

        /* Every applicant leaves a phone number with area code,
           whether that number is on WhatsApp, and an email — so
           Luiso can send updates on their application and on
           launch, by WhatsApp where they use it, otherwise by
           email. Anything already volunteered is not re-asked. */
        function contactQuestion(profile) {
          if (!profile.phone && !profile.phoneDeferred) {
            return { key: 'phone',
              prompt: 'What\u2019s your phone number, with area code? We\u2019ll use it to send you updates on your application and on launch.' };
          }
          if (profile.whatsapp === null && !profile.whatsappDeferred) {
            return { key: 'whatsapp',
              prompt: profile.phone ?
                'Is ' + profile.phone + ' on WhatsApp?' :
                'Is this number on WhatsApp?',
              options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }] };
          }
          if (!profile.email && !profile.emailDeferred) {
            return { key: 'email',
              prompt: profile.whatsapp ?
                'And your email, so we have both ways to reach you with updates?' :
                'And your email? We\u2019ll send you updates on your application and on launch there.' };
          }
          return null;
        }

        /* The planner: not a script. It looks at what the
           applicant has actually said, follows up on it, and
           asks for what is still missing \u2014 name, where they
           live and zip, full company name and exact company
           address, their function inside the company, and the
           detail that decides matching. Anything known is
           skipped; anything irrelevant is never asked. */
        function nextQuestion() {
          var profile = application.profile;
          var host = application.role === 'host';
          if (!application.role) {
            return { key: 'role', prompt: 'Are you applying to host \u2014 offer stays, yachts, cars or services \u2014 or to help, picking up gigs in your category?',
              options: [{ value: 'host', label: 'Hosting' }, { value: 'helper', label: 'Helping' }] };
          }
          if (!profile.categories.length) {
            return { key: 'functions',
              prompt: 'Tell me about yourself \u2014 what do you do? Talk freely, in your own words, or pick from the list below \u2014 tap as many categories as apply. I\u2019ll pick up the details as we go and only ask about anything still missing. I only alert you for ' + (host ? 'requests' : 'gigs') + ' in the categories you actually do.',
              categoryPicker: true };
          }
          /* Categories heard in their own words are shown back
             with the full list one tap away, so the applicant
             can add more categories before we go deeper. */
          if (!profile.categoriesConfirmed) {
            return { key: 'confirmCategories',
              prompt: 'Here\u2019s what I understood: ' + profile.categories.join(', ') + '. Add any other categories you do, or continue if that\u2019s all.',
              options: [{ value: '__picker__', label: 'Add more categories' },
                { value: 'right', label: 'That\u2019s all I do' }] };
          }
          if (isVipHostPath(profile)) {
            profile.primary = 'VIP Hosts';
            profile.categoriesConfirmed = true;
            if (!profile.companyFunction) profile.companyFunction = 'VIP Host';
            if (!profile.inventory) profile.inventory = 'no inventory';
            if (!profile.venues.length) {
              return { key: 'vipVenue',
                prompt: 'Which venue do you host at? Search for it below \u2014 real places will appear as you type, pick yours and I\u2019ll drop its actual pin. Or use your current location if you\u2019re there now, or just type the name.',
                locationSearch: { kind: 'venue' } };
            }
            if (profile.awaitingMoreVenues) {
              return { key: 'vipMoreVenues',
                prompt: 'Which other venues do you host at? Search and pin them one at a time below, or list them all by typing.',
                locationSearch: { kind: 'venue-more' } };
            }
            if (!profile.venuesComplete) {
              return { key: 'vipOtherVenues',
                prompt: profile.venues.length > 1 ?
                  'Do you host at any other venues, or just these?' :
                  'Do you host at any other venues, or just this one?',
                options: [
                  { value: 'just', label: profile.venues.length > 1 ? 'Just these' : 'Just this one' },
                  { value: 'other', label: 'Other venues too' }
                ] };
            }
            if (!profile.vipHandle) {
              return { key: 'vipHandle',
                prompt: 'What do you handle at ' +
                  (profile.venues.length > 1 ? 'those venues' : profile.venue) +
                  ' \u2014 tables, access, reservations, guest lists, or something else? Tell me in your own words.',
                multi: multiQuestion([{ id: 'answers', options: tapOptions(
                  ['Tables', 'Access', 'Reservations', 'Guest lists', 'Bottle service']) }]) };
            }
            if (!profile.homeCity) {
              return { key: 'vipHome',
                prompt: 'Where do you live? City and ZIP code is enough \u2014 never your exact home address.',
                options: tapOptions(['Miami', 'Miami Beach', 'Brickell', 'Fort Lauderdale',
                  'Palm Beach', 'New York', 'Los Angeles']) };
            }
            if (!profile.homeZip && !profile.homeZipSkipped) {
              return { key: 'homeZip', prompt: 'Which zip code?',
                options: [{ value: 'defer', label: 'I\u2019ll add it on the review form' }] };
            }
            if ((!profile.operatingDays.length || !profile.operatingHours) &&
                !profile.operatingScheduleDeferred) {
              return operatingScheduleQuestion(profile,
                'Which days and hours do you usually work at ' +
                (profile.venues.length > 1 ? 'those venues' : profile.venue) +
                ' \u2014 your days and hours of operation?');
            }
            if (!profile.availability) {
              return { key: 'availability',
                prompt: 'And how fast can you usually reply when a request comes in?',
                multi: multiQuestion([{ id: 'answers', options: tapOptions(
                  ['Within minutes', 'Within an hour', 'Same day', 'Reachable 24/7']) }]) };
            }
            if (!profile.fullName) {
              return { key: 'name',
                prompt: 'And your full name, for your waitlist profile?' };
            }
            var vipContact = contactQuestion(profile);
            if (vipContact) return vipContact;
            if (!profile.vipExtraDone) {
              return { key: 'vipExtra',
                prompt: 'Last one, optional: anything else I should know \u2014 how long you\u2019ve done this, what you\u2019re best at, or whether you can confirm a table yourself? Or just say skip.',
                multi: multiQuestion([{ id: 'answers', options: tapOptions(
                  ['I can confirm a table myself', 'Fast to reply', 'Long experience',
                   'Best tables in the venue', 'Skip']) }]) };
            }
            if (!profile.summaryConfirmed) {
              return { key: 'review', reviewForm: true,
                prompt: 'That\u2019s it \u2014 short and simple. Here\u2019s everything I collected, on one form \u2014 check it, correct anything, and add what I didn\u2019t ask. I\u2019ll only alert you for ' +
                  (host ? 'requests' : 'gigs') + ' at ' + profile.venues.join(', ') +
                  ', and your personal information stays private.' };
            }
            return null;
          }
          if (!host && !profile.roleFitChecked && profile.relationship !== 'company' &&
              profile.categories.every(function (c) { return HOST_ONLY_CATEGORIES.indexOf(c) !== -1; })) {
            return { key: 'roleFit',
              prompt: profile.categories.join(', ') + ' usually sits on the Hosting side. Are you offering it yourself as a host, or looking for gigs working for a company in that field?',
              options: [{ value: 'host', label: 'I\u2019m offering it \u2014 Hosting' }, { value: 'helper-company', label: 'Gigs for a company' }] };
          }
          if (profile.categories.length > 2 && !profile.primary) {
            return { key: 'primary',
              prompt: 'You do a few things \u2014 which one is your main category, the one I should think of first?',
              options: profile.categories.map(function (c) { return { value: c, label: c }; }) };
          }
          /* Each of the 32 categories has its own collection
             model — the detail question and follow-up that
             matter for that job. The brain follows the model
             for every category the applicant offers, in
             conversation, skipping whatever their own words
             already covered. */
          var detailCategories = profile.primary ?
            [profile.primary].concat(profile.categories.filter(function (c) { return c !== profile.primary; })) :
            profile.categories.slice();
          for (var d = 0; d < detailCategories.length; d += 1) {
            var category = detailCategories[d];
            if (profile.detail[category]) continue;
            if (detailCovered(category)) {
              profile.detail[category] = detailSentence(category) || 'Covered in your description';
              continue;
            }
            return { key: 'detail:' + category, category: category, prompt: DETAIL_QUESTIONS[category],
              multi: multiQuestion([{ id: 'answers', options: tapOptions(DETAIL_OPTIONS[category]) }]) };
          }
          /* Follow up on the main category from what they said,
             before moving on \u2014 sales or charters leads to
             inventory, properties lead to portfolio, and so on. */
          var mainCategory = profile.primary || profile.categories[0];
          for (var f = 0; f < detailCategories.length; f += 1) {
            var followCategory = detailCategories[f];
            if (!profile.detail[followCategory] || profile.followUp[followCategory] ||
                followUpCovered(followCategory)) continue;
            var followPrompt = CATEGORY_FOLLOWUPS[followCategory].prompt;
            if (followCategory === 'Yacht Brokerage') {
              if (/\bcharter/.test(profile.allText) && !/\bsales|sell/.test(profile.allText)) {
                followPrompt = 'For those charters, which inventory do you have access to \u2014 yachts you manage as central agent, or through other companies?';
              } else if (/\bsales|sell/.test(profile.allText) && !/\bcharter/.test(profile.allText)) {
                followPrompt = 'For those sales, are the yachts your own listings as central agent, or through other companies?';
              }
            }
            return { key: 'followUp:' + followCategory, category: followCategory, prompt: followPrompt,
              multi: multiQuestion([{ id: 'answers', options: tapOptions(FOLLOWUP_OPTIONS[followCategory]) }]) };
          }
          if (!profile.licensesDone &&
              intersects(profile.categories, ['Captains', 'Stews & Crew'])) {
            var licenseGroups = [];
            if (profile.categories.indexOf('Captains') !== -1) {
              licenseGroups.push({ id: 'captain', label: 'Captain licenses',
                options: tapOptions(LICENSE_OPTIONS.captain) });
            }
            licenseGroups.push({ id: 'crew', label: 'Crew certificates',
              options: tapOptions(LICENSE_OPTIONS.crew.concat(['None yet'])) });
            return { key: 'licenses', prompt: licensePrompt(profile),
              multi: multiQuestion(licenseGroups,
                'Tap every license and certificate you hold \u2014 or type them below.') };
          }
          if (!profile.relationship) {
            return { key: 'relationship',
              prompt: host ? 'Is this your own business, or do you work for a company?' :
                'Do you work independently, or for a company?',
              options: [
                { value: 'owner', label: host ? 'My own business' : 'Independent' },
                { value: 'company', label: 'I work for a company' },
                { value: 'both', label: 'Both' }
              ] };
          }
          var businessLike = intersects(profile.categories,
            ['Gyms', 'Stay Management', 'Yacht Brokerage', 'Private Aviation', 'Real Estate', 'Transportation', 'Events', 'Concierge', 'Reservations', 'Access']);
          if (!profile.company && !profile.companySkipped &&
              (profile.relationship === 'company' || profile.relationship === 'both' ||
               (profile.relationship === 'owner' && businessLike))) {
            return { key: 'company',
              prompt: profile.relationship === 'owner' ?
                'What\u2019s the full company name? If you trade under your own name, just say so.' :
                'What\u2019s the full company name?',
              options: [{ value: 'own-name', label: 'I trade under my own name' }] };
          }
          /* The owner is never asked if they are a manager \u2014
             they are asked their function inside the company and
             left to talk about themselves. */
          if (!profile.companyFunction &&
              (profile.company || profile.relationship === 'company' || profile.relationship === 'both' ||
               (profile.relationship === 'owner' && businessLike))) {
            return { key: 'companyFunction',
              prompt: profile.relationship === 'owner' ?
                'As the owner, what\u2019s your function inside ' + (profile.company || 'the company') + '? CEO, founder, broker, operations \u2014 tell me how you run it, and a little about yourself.' :
                'What\u2019s your function at ' + (profile.company || 'the company') + '? Tell me what you actually do there.',
              options: tapOptions(['CEO', 'Founder', 'Owner', 'Broker', 'Manager',
                'Operations manager', 'Employee', 'Reseller']) };
          }
          if ((profile.relationship === 'company' || profile.relationship === 'both') && !profile.authority) {
            return { key: 'authority',
              prompt: 'When a ' + (host ? 'request' : 'gig') + ' comes in, can you accept and confirm it yourself, or does someone else approve it?',
              options: [
                { value: 'direct', label: 'I can confirm myself' },
                { value: 'approval', label: 'Someone else approves' }
              ] };
          }
          if (host && !profile.inventory && intersects(profile.categories, INVENTORY_CATEGORIES)) {
            return { key: 'inventory', prompt: inventoryPrompt(profile),
              options: [
                { value: 'own', label: 'My own \u2014 central agent' },
                { value: 'through', label: 'Through other companies' },
                { value: 'mix', label: 'A mix of both' }
              ] };
          }
          /* The company's exact address \u2014 never the home one.
             A location search drops the actual pin: the pin is
             stored and matched from, not just the typed text.
             Guests see the area only; the exact pin is shared
             only after a booking is paid and confirmed. */
          if (!profile.address && !profile.addressDeferred &&
              (profile.company || intersects(profile.categories, FIXED_CATEGORIES))) {
            return { key: 'address',
              prompt: 'What\u2019s the full company address for ' + (profile.company || 'the company') + ', exactly as it is? Search for it below \u2014 real places will appear as you type. Pick yours and a pin drops at the actual location; that pin is what I store and match from, not just the typed text. If you\u2019re there now, use your current location instead. Office or suite number is optional \u2014 you can add it on the review form.\nIt stays private: guests see the area only, and your exact pin is shared only after a booking is paid and confirmed.',
              locationSearch: { kind: 'address' },
              options: [{ value: 'defer', label: 'I\u2019ll confirm it later' }] };
          }
          if (profile.address && !profile.addressConfirmed) {
            profile.addressConfirmed = true;
          }
          if (!profile.homeCity) {
            return { key: 'home',
              prompt: 'Where do you live? City and ZIP code is enough \u2014 never your exact home address.',
              options: tapOptions(['Miami', 'Miami Beach', 'Brickell', 'Fort Lauderdale',
                'Palm Beach', 'New York', 'Los Angeles']) };
          }
          if (!profile.homeZip && !profile.homeZipSkipped) {
            return { key: 'homeZip', prompt: 'Which zip code?',
              options: [{ value: 'defer', label: 'I\u2019ll add it on the review form' }] };
          }
          if (!profile.area) {
            return { key: 'area',
              prompt: 'And where do you serve \u2014 just around ' + profile.homeCity + ' locally, or other cities too? Search below and drop a pin where you serve, tap every area you cover, or type your cities. Your pin is what I match from; guests see the area only.',
              locationSearch: { kind: 'service-area' },
              multi: multiQuestion([{ id: 'answers', options: tapOptions(
                ['Miami', 'Miami Beach', 'South Beach', 'Brickell', 'Wynwood',
                 'Coconut Grove', 'Coral Gables', 'Fort Lauderdale', 'Palm Beach',
                 'the Bahamas', 'New York', 'Los Angeles']) }],
                'Tap every area you serve \u2014 or type your cities below.') };
          }
          if (!profile.experienceYears && !profile.experienceNote) {
            return { key: 'experience',
              prompt: 'Tell me about your experience in ' + mainCategory + ' \u2014 how long have you been doing it, and what kind of clients or settings?',
              options: tapOptions(['Less than 1 year', '1\u20133 years', '3\u20135 years',
                '5\u201310 years', '10+ years']) };
          }
          if ((!profile.operatingDays.length || !profile.operatingHours) &&
              !profile.operatingScheduleDeferred) {
            return operatingScheduleQuestion(profile, host ?
              'Which days and hours do you operate \u2014 your days and hours of operation for ' + mainCategory + '?' :
              'Which days and hours are you available for gigs in ' + mainCategory + '?');
          }
          if (!profile.availability) {
            return { key: 'availability',
              prompt: host ? 'When a traveler request in ' + mainCategory + ' matches you, how fast can you usually respond?' :
                'When a gig in ' + mainCategory + ' comes up, how quickly can you usually take it?',
              multi: multiQuestion([{ id: 'answers', options: tapOptions(
                ['Within minutes', 'Within an hour', 'Same day', 'Reachable 24/7',
                 'By appointment']) }]) };
          }
          var mobile = !profile.categories.every(function (c) { return FIXED_CATEGORIES.indexOf(c) !== -1; });
          if (mobile && !profile.locationPermission) {
            return { key: 'location',
              prompt: 'Will you allow your current location while you\u2019re providing a service, so the guest knows when it\u2019s delivered or exactly where it is? You can keep it off the rest of the time, and it is never shared before a booking is paid and confirmed.',
              options: [
                { value: 'while-providing', label: 'Allow while I provide a service' },
                { value: 'not-now', label: 'Not now' }
              ] };
          }
          if (!profile.strengths && !profile.strengthsSkipped) {
            return { key: 'strengths',
              prompt: 'Last one: when I\u2019m choosing between you and another option in ' + mainCategory + ' around ' + profile.area + ', what should make me pick you? Give me the real reason, not a slogan.',
              multi: multiQuestion([{ id: 'answers', options: tapOptions(
                ['Fast response', 'Local network', 'Licensed & insured',
                 'Exclusive access', 'Best value', 'Always reliable']) }]) };
          }
          if (!profile.fullName) {
            return { key: 'name',
              prompt: 'And your full name, for your waitlist profile?' };
          }
          var contact = contactQuestion(profile);
          if (contact) return contact;
          if (!profile.summaryConfirmed) {
            return { key: 'review', reviewForm: true,
              prompt: 'That\u2019s the interview. Here\u2019s everything I collected, on one form \u2014 check it, correct anything, and add what I didn\u2019t ask. I\u2019ll only alert you for ' +
                (host ? 'requests' : 'gigs') + ' in your categories around ' +
                (profile.area && profile.area !== 'area to confirm' ? profile.area : 'your area') +
                ', and your personal information stays private.' };
          }
          return null;
        }

        /* The review form: the applicant's waitlist entry.
           Everything the interview collected, pre-filled and
           editable, plus website, bio and a profile photo.
           Submitting joins the waitlist with this full profile
           and confirms where updates will be sent. */
        function cleanCollected(value) {
          if (!value) return '';
          if (/^(to confirm|area to confirm|name to confirm)$/i.test(String(value).trim())) return '';
          return String(value).trim();
        }

        function initialsFor(name) {
          var words = cleanCollected(name).split(/\s+/).filter(Boolean);
          if (!words.length) return 'L';
          return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
        }

        function jobTitleValue(profile) {
          var fn = cleanCollected(profile.companyFunction);
          if (fn && fn.length <= 50) return fn;
          if (fn) {
            var title = fn.match(/\b(ceo|co-founder|founder|owner-operator|owner|managing director|director|charter broker|broker|operations manager|manager|reseller|employee)\b/i);
            if (title) {
              return title[1].toLowerCase() === 'ceo' ? 'CEO' :
                title[1].replace(/\b\w/g, function (c) { return c.toUpperCase(); });
            }
          }
          if (profile.authority === 'reseller') return 'Reseller';
          if (profile.relationship === 'owner') return 'Owner';
          if (profile.relationship === 'company') return 'Employee';
          if (profile.relationship === 'both') return 'Owner / employee';
          return '';
        }

        function experienceValue(profile) {
          var note = cleanCollected(profile.experienceNote);
          if (profile.experienceYears) {
            return profile.experienceYears + ' years' + (note ? ' \u2014 ' + note : '');
          }
          return note;
        }

        function serviceDetailsValue(profile) {
          if (cleanCollected(profile.serviceDetails)) {
            return cleanCollected(profile.serviceDetails);
          }
          var lines = [];
          Object.keys(profile.detail).forEach(function (category) {
            var detail = cleanCollected(profile.detail[category]);
            if (detail && detail !== 'Covered in your description' &&
                profile.categories.indexOf(category) !== -1) {
              lines.push(category + ': ' + detail);
            }
          });
          Object.keys(profile.followUp).forEach(function (category) {
            var followUp = cleanCollected(profile.followUp[category]);
            if (followUp && followUp !== 'To confirm later' &&
                profile.categories.indexOf(category) !== -1) {
              lines.push(category + ': ' + followUp);
            }
          });
          if (profile.languages.length) lines.push('Languages: ' + profile.languages.join(', '));
          if (profile.credentials.length) lines.push('Credentials: ' + profile.credentials.join(', '));
          return lines.join('\n');
        }

        function inventoryValue(profile, which) {
          var inventory = profile.inventory || '';
          if (!inventory || inventory === 'to confirm') return '';
          if (inventory === 'no inventory') return 'no';
          if (inventory.indexOf('mix') !== -1) return 'yes';
          if (inventory.indexOf('own inventory') !== -1) return which === 'own' ? 'yes' : 'no';
          if (inventory.indexOf('through other') !== -1) return which === 'own' ? 'no' : 'yes';
          return '';
        }

        function canonicalCategory(token) {
          var norm = normText(token);
          var found = null;
          CATEGORY_GROUPS.forEach(function (group) {
            group.categories.forEach(function (category) {
              if (normText(category) === norm) found = category;
            });
          });
          if (found) return found;
          if (norm === 'chauffeur on call') return 'Chauffeur \u00B7 on call';
          var detected = detectCategories(token);
          return detected.length === 1 ? detected[0] : null;
        }

        function parseCategories(value) {
          var categories = [];
          var unknown = [];
          String(value || '').split(/[,;\n]+/).forEach(function (part) {
            var token = part.trim();
            if (!token) return;
            var resolved = canonicalCategory(token);
            if (resolved) {
              if (categories.indexOf(resolved) === -1) categories.push(resolved);
              return;
            }
            var pieces = token.split(/\s+and\s+/i);
            if (pieces.length > 1 && pieces.every(function (piece) {
              return canonicalCategory(piece.trim());
            })) {
              pieces.forEach(function (piece) {
                var pieceCategory = canonicalCategory(piece.trim());
                if (categories.indexOf(pieceCategory) === -1) categories.push(pieceCategory);
              });
              return;
            }
            unknown.push(token);
          });
          return { categories: categories, unknown: unknown };
        }

        function reviewField(grid, config) {
          var wrap = document.createElement('div');
          wrap.className = 'review-field' + (config.wide ? ' wide' : '');
          var label = document.createElement('label');
          label.htmlFor = 'review-' + config.name;
          label.textContent = config.label + (config.required ? ' *' : '');
          wrap.appendChild(label);
          var control = document.createElement(config.tag || 'input');
          control.id = 'review-' + config.name;
          control.name = config.name;
          if (!config.tag || config.tag === 'input') control.type = config.type || 'text';
          if (config.rows) control.rows = config.rows;
          if (config.placeholder) control.placeholder = config.placeholder;
          if (config.autocomplete) control.autocomplete = config.autocomplete;
          if (config.inputMode) control.setAttribute('inputmode', config.inputMode);
          if (config.disabled) control.disabled = true;
          if (config.options) {
            config.options.forEach(function (option) {
              var optionEl = document.createElement('option');
              optionEl.value = option[0];
              optionEl.textContent = option[1];
              control.appendChild(optionEl);
            });
          }
          control.value = config.value || '';
          if (config.suggestions) {
            var list = document.createElement('datalist');
            list.id = 'review-' + config.name + '-list';
            config.suggestions.forEach(function (suggestion) {
              var suggestionEl = document.createElement('option');
              suggestionEl.value = suggestion;
              list.appendChild(suggestionEl);
            });
            control.setAttribute('list', list.id);
            wrap.appendChild(list);
          }
          wrap.appendChild(control);
          if (config.help) {
            var help = document.createElement('p');
            help.className = 'review-help';
            help.textContent = config.help;
            wrap.appendChild(help);
          }
          grid.appendChild(wrap);
          return control;
        }

        function reviewSection(form, title) {
          var heading = document.createElement('p');
          heading.className = 'review-section';
          heading.textContent = title;
          form.appendChild(heading);
          var grid = document.createElement('div');
          grid.className = 'review-grid';
          form.appendChild(grid);
          return grid;
        }

        function renderReviewForm() {
          var profile = application.profile;
          var updating = application.mode === 'update';
          panel.classList.add('review-open');
          var form = document.createElement('form');
          form.className = 'review-form';
          form.noValidate = true;
          form.setAttribute('aria-label', updating ?
            'Update your application details' : 'Review your application');

          var heading = document.createElement('h3');
          heading.tabIndex = -1;
          heading.textContent = updating ?
            'Update your details' : 'Review your application';
          form.appendChild(heading);
          var intro = document.createElement('p');
          intro.className = 'review-intro';
          intro.textContent = updating ?
            'This is the application for ' + (profile.phone || application.phone || 'your phone number') +
              '. Correct any field below, then save \u2014 there is no need to apply again.' :
            'This full profile is your application. Everything from our conversation is filled in below, including your map pin \u2014 correct any field, search again to move the pin, and add anything I didn\u2019t ask for.';
          form.appendChild(intro);
          if (profile.toVerify.length) {
            var toVerify = document.createElement('p');
            toVerify.className = 'review-intro';
            toVerify.textContent = 'Still to confirm from the interview: ' +
              profile.toVerify.map(function (item) {
                return item.replace(/ detail$/, '')
                  .replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
              }).join('; ') + '.';
            form.appendChild(toVerify);
          }

          var error = document.createElement('p');
          error.className = 'review-error';
          error.setAttribute('role', 'alert');
          error.hidden = true;

          function showError(message) {
            error.textContent = message;
            error.hidden = false;
          }

          /* Profile photo, with a local preview only. */
          var aboutGrid = reviewSection(form, 'About you');
          var photoRow = document.createElement('div');
          photoRow.className = 'review-photo wide';
          var photoPreview = document.createElement('div');
          photoPreview.className = 'review-photo-preview';
          photoPreview.setAttribute('aria-hidden', 'true');
          var photoInitials = document.createElement('span');
          photoInitials.textContent = initialsFor(profile.fullName);
          if (profile.photoUrl) {
            var existingPhoto = document.createElement('img');
            existingPhoto.src = profile.photoUrl;
            existingPhoto.alt = '';
            photoPreview.appendChild(existingPhoto);
          } else {
            photoPreview.appendChild(photoInitials);
          }
          photoRow.appendChild(photoPreview);
          var photoField = document.createElement('div');
          photoField.className = 'review-field';
          var photoLabel = document.createElement('label');
          photoLabel.htmlFor = 'review-photo';
          photoLabel.textContent = 'Profile photo';
          photoField.appendChild(photoLabel);
          var photoInput = document.createElement('input');
          photoInput.id = 'review-photo';
          photoInput.name = 'photo';
          photoInput.type = 'file';
          photoInput.accept = 'image/*';
          photoInput.setAttribute('aria-label', 'Profile photo');
          photoField.appendChild(photoInput);
          var photoHelp = document.createElement('p');
          photoHelp.className = 'review-help';
          photoHelp.textContent = profile.photoUrl ?
            'Your current photo \u2014 choose a new one to replace it.' :
            'A clear photo of yourself, so guests know who they are booking.';
          photoField.appendChild(photoHelp);
          photoRow.appendChild(photoField);
          aboutGrid.appendChild(photoRow);

          var controls = {};
          /* Pins being edited on this form. They save onto the
             profile on submit; searching here uses the same
             location search as the interview. */
          var selectedAddressPin = clonePin(profile.addressPin);
          var selectedServicePins = (profile.servicePins || [])
            .map(clonePin).filter(Boolean);
          var locationsPinSearch = null;
          controls.fullName = reviewField(aboutGrid, {
            name: 'full-name', label: 'Full name', wide: true, required: true,
            value: cleanCollected(profile.fullName), autocomplete: 'name',
            placeholder: 'Your full name'
          });
          controls.role = reviewField(aboutGrid, {
            name: 'role', label: 'Applying as', tag: 'select',
            value: application.role || 'host',
            options: [['host', 'Host'], ['helper', 'Helper']]
          });
          controls.email = reviewField(aboutGrid, {
            name: 'email', label: 'Email', type: 'email', required: true,
            value: profile.email || '', autocomplete: 'email',
            inputMode: 'email', placeholder: 'you@example.com'
          });
          controls.phone = reviewField(aboutGrid, {
            name: 'phone', label: 'Phone number (with area code)', type: 'tel',
            required: true, disabled: !!application.phoneKey,
            value: profile.phone || application.phone || '', autocomplete: 'tel',
            inputMode: 'tel', placeholder: '+1 305 555 0123',
            help: application.phoneKey ?
              'The number you logged in with \u2014 one application per phone number.' : ''
          });
          controls.whatsapp = reviewField(aboutGrid, {
            name: 'whatsapp', label: 'Is this number on WhatsApp?',
            tag: 'select', required: true,
            value: profile.whatsapp === true ? 'yes' :
              profile.whatsapp === false ? 'no' : '',
            options: [['', 'Select'], ['yes', 'Yes'], ['no', 'No']],
            help: 'We send updates on your application and on launch by WhatsApp where you use it, otherwise by email.'
          });
          controls.homeCity = reviewField(aboutGrid, {
            name: 'home-city', label: 'Where you live \u2014 city', required: true,
            value: cleanCollected(profile.homeCity), autocomplete: 'address-level2',
            placeholder: 'City',
            help: 'City and ZIP only \u2014 never your exact home address.'
          });
          controls.homeZip = reviewField(aboutGrid, {
            name: 'home-zip', label: 'ZIP / postal code',
            value: profile.homeZip || '', autocomplete: 'postal-code',
            placeholder: 'ZIP code'
          });

          var companyGrid = reviewSection(form, 'Company');
          controls.company = reviewField(companyGrid, {
            name: 'company', label: 'Company name', wide: true,
            value: profile.company || profile.venues.join(', ') || profile.venue || '',
            autocomplete: 'organization',
            placeholder: 'Full company name \u2014 leave blank if you trade under your own name'
          });
          controls.jobTitle = reviewField(companyGrid, {
            name: 'job-title', label: 'Job title',
            value: jobTitleValue(profile),
            placeholder: 'Owner, employee, CEO, reseller, broker\u2026',
            suggestions: ['Owner', 'Employee', 'CEO', 'Founder', 'Co-founder',
              'Broker', 'Reseller', 'Manager', 'Operations manager', 'Director']
          });
          controls.website = reviewField(companyGrid, {
            name: 'website', label: 'Website', type: 'url',
            value: profile.website || '', autocomplete: 'url',
            inputMode: 'url', placeholder: 'yourcompany.com'
          });
          controls.address = reviewField(companyGrid, {
            name: 'address', label: 'Address (company)', wide: true,
            value: profile.address || '', autocomplete: 'street-address',
            placeholder: profile.addressDeferred ?
              'Full company address \u2014 to confirm later' :
              'Full company address, exactly as it is',
            help: 'Kept private \u2014 listings show the area only, and your exact pin is shared only after a booking is paid and confirmed.'
          });
          var addressPinSearch = createLocationSearch({
            inReview: true,
            title: 'Pin the company address',
            label: 'Search for the company address',
            placeholder: 'Company, street address or place',
            initialPin: selectedAddressPin,
            initialQuery: selectedAddressPin ? '' :
              (profile.address || profile.company || ''),
            zoom: 16,
            confirmLabel: 'Use this pin',
            help: 'The same search as the interview: real places ' +
              'appear as you type, pick yours and the pin drops at ' +
              'the actual location. Or use your current location, ' +
              'tap the map, or drag the pin.',
            onCandidateChange: function (pin) {
              selectedAddressPin = pin;
              if (pin) {
                controls.address.value = pin.addressText;
                controls.address.removeAttribute('aria-invalid');
              }
            },
            onConfirm: function (pin, api) {
              selectedAddressPin = pin;
              controls.address.value = pin.addressText;
              api.setStatus('Pin ready \u2014 it saves with your ' +
                'profile when you submit. Guests see ' +
                pin.areaLabel + ' only.');
            }
          });
          controls.address.parentNode.appendChild(addressPinSearch.element);
          controls.address.addEventListener('input', function () {
            if (!controls.address.value.trim() && selectedAddressPin) {
              selectedAddressPin = null;
              addressPinSearch.clearCandidate(
                'Pin cleared with the address. Search above to drop a new one.');
            } else if (selectedAddressPin &&
                controls.address.value.trim() !== selectedAddressPin.addressText) {
              addressPinSearch.setStatus('Address edited \u2014 keep ' +
                'this pin if only the suite or office changed, or ' +
                'search again to move the pin.');
            }
          });

          var servicesGrid = reviewSection(form, 'Services');
          /* Multi-value answers show as a visible list —
             categories, licenses, locations and days — each
             removable, with a way to add more right there. */
          var allCategories = [];
          CATEGORY_GROUPS.forEach(function (group) {
            group.categories.forEach(function (category) { allCategories.push(category); });
          });
          var selectedCategories = profile.categories.slice();
          var selectedDays = (profile.operatingDays || []).slice();
          var licenseValues = profile.licenses.slice();
          if (profile.licenseNote && licenseValues.indexOf(profile.licenseNote) === -1) {
            licenseValues.push(profile.licenseNote);
          }
          var locationValues = [];
          if (profile.venues.length) {
            var venueCity = profile.venueCity || cleanCollected(profile.area);
            locationValues = profile.venues.map(function (venue) {
              return venueCity && venue.indexOf(venueCity) === -1 ?
                venue + ' \u2014 ' + venueCity : venue;
            });
          } else if (cleanCollected(profile.area)) {
            locationValues = cleanCollected(profile.area)
              .split(/\s*;\s*/).filter(Boolean);
            if (profile.travel && locationValues.length === 1) {
              locationValues[0] += ' \u2014 ' + profile.travel;
            }
          } else if (cleanCollected(profile.homeCity)) {
            locationValues = [cleanCollected(profile.homeCity)];
          }

          function listField(label, required) {
            var wrap = document.createElement('div');
            wrap.className = 'review-field wide';
            var labelEl = document.createElement('span');
            labelEl.className = 'review-field-label';
            labelEl.textContent = label + (required ? ' *' : '');
            wrap.appendChild(labelEl);
            var list = document.createElement('div');
            wrap.appendChild(list);
            servicesGrid.appendChild(wrap);
            return { wrap: wrap, list: list };
          }
          function addReviewHelp(wrap, text) {
            var help = document.createElement('p');
            help.className = 'review-help';
            help.textContent = text;
            wrap.appendChild(help);
            return help;
          }
          function togglePill(label, onClick) {
            var button = document.createElement('button');
            button.type = 'button';
            button.className = 'review-toggle-pill';
            button.textContent = label;
            button.setAttribute('aria-pressed', 'false');
            button.addEventListener('click', onClick);
            return button;
          }
          function emptyListNote(text) {
            var note = document.createElement('p');
            note.className = 'review-empty';
            note.textContent = text;
            return note;
          }

          /* Categories: the selected list, plus the full list
             to add more categories from. */
          var categoriesField = listField('Categories / services you offer', true);
          categoriesField.list.className = 'review-pill-list';
          categoriesField.list.setAttribute('aria-label', 'Your categories');
          var categoriesAddButton = document.createElement('button');
          categoriesAddButton.type = 'button';
          categoriesAddButton.className = 'review-add-button';
          categoriesAddButton.textContent = '+ Add more categories';
          categoriesAddButton.setAttribute('aria-expanded', 'false');
          categoriesField.wrap.appendChild(categoriesAddButton);
          var categoriesPanel = document.createElement('div');
          categoriesPanel.className = 'review-category-panel';
          categoriesPanel.hidden = true;
          categoriesField.wrap.appendChild(categoriesPanel);
          addReviewHelp(categoriesField.wrap,
            'You are only alerted for these categories. Tap \u00D7 to remove one, or add more from the full list.');
          var categoryToggleButtons = [];
          CATEGORY_GROUPS.forEach(function (group) {
            var groupEl = document.createElement('div');
            var groupName = document.createElement('p');
            groupName.className = 'review-category-group-name';
            groupName.textContent = group.name;
            groupEl.appendChild(groupName);
            var optionsEl = document.createElement('div');
            optionsEl.className = 'review-pill-list';
            group.categories.forEach(function (category) {
              var button = togglePill(category, function () { toggleCategory(category); });
              button.setAttribute('data-category', category);
              optionsEl.appendChild(button);
              categoryToggleButtons.push(button);
            });
            groupEl.appendChild(optionsEl);
            categoriesPanel.appendChild(groupEl);
          });
          categoriesAddButton.addEventListener('click', function () {
            categoriesPanel.hidden = !categoriesPanel.hidden;
            categoriesAddButton.setAttribute('aria-expanded',
              categoriesPanel.hidden ? 'false' : 'true');
            categoriesAddButton.textContent = categoriesPanel.hidden ?
              '+ Add more categories' : 'Hide category list';
          });
          function toggleCategory(category) {
            var at = selectedCategories.indexOf(category);
            if (at === -1) selectedCategories.push(category);
            else selectedCategories.splice(at, 1);
            selectedCategories.sort(function (a, b) {
              return allCategories.indexOf(a) - allCategories.indexOf(b);
            });
            renderSelectedCategories();
          }
          function renderSelectedCategories() {
            categoriesField.list.innerHTML = '';
            if (!selectedCategories.length) {
              categoriesField.list.appendChild(
                emptyListNote('No categories yet \u2014 add at least one.'));
            }
            selectedCategories.forEach(function (category) {
              var pill = document.createElement('span');
              pill.className = 'review-pill';
              var pillLabel = document.createElement('span');
              pillLabel.textContent = category;
              pill.appendChild(pillLabel);
              var remove = document.createElement('button');
              remove.type = 'button';
              remove.textContent = '\u00D7';
              remove.setAttribute('aria-label', 'Remove ' + category);
              remove.addEventListener('click', function () { toggleCategory(category); });
              pill.appendChild(remove);
              categoriesField.list.appendChild(pill);
            });
            categoryToggleButtons.forEach(function (button) {
              button.setAttribute('aria-pressed',
                selectedCategories.indexOf(button.getAttribute('data-category')) !== -1 ?
                  'true' : 'false');
            });
            updatePrimaryOptions();
            renderAvailableLicenses();
          }
          controls.primary = reviewField(servicesGrid, {
            name: 'primary', label: 'Main category', tag: 'select',
            value: profile.primary || selectedCategories[0] || '',
            options: selectedCategories.length ?
              selectedCategories.map(function (category) { return [category, category]; }) :
              [['', 'Add a category first']]
          });
          function updatePrimaryOptions() {
            if (!controls.primary) return;
            var current = controls.primary.value;
            controls.primary.innerHTML = '';
            if (!selectedCategories.length) {
              var emptyOption = document.createElement('option');
              emptyOption.value = '';
              emptyOption.textContent = 'Add a category first';
              controls.primary.appendChild(emptyOption);
              controls.primary.value = '';
              return;
            }
            selectedCategories.forEach(function (category) {
              var optionEl = document.createElement('option');
              optionEl.value = category;
              optionEl.textContent = category;
              controls.primary.appendChild(optionEl);
            });
            controls.primary.value =
              selectedCategories.indexOf(current) !== -1 ? current : selectedCategories[0];
          }
          renderSelectedCategories();

          controls.serviceDetails = reviewField(servicesGrid, {
            name: 'service-details', label: 'Service details', tag: 'textarea',
            rows: 4, wide: true, value: serviceDetailsValue(profile),
            placeholder: 'The detail that decides the right match \u2014 what you offer, for whom, and how.'
          });
          var longFunction = cleanCollected(profile.companyFunction);
          controls.bio = reviewField(servicesGrid, {
            name: 'bio', label: 'Bio', tag: 'textarea', rows: 3, wide: true,
            value: cleanCollected(profile.strengths) ||
              (longFunction.length > 50 ? longFunction : ''),
            placeholder: 'A short bio \u2014 who you are and why guests should choose you.'
          });

          /* Licenses: a visible list, add your own, or tap from
             the licenses captains and crew hold. */
          var licensesField = listField('Licenses & certificates', false);
          licensesField.list.className = 'review-list';
          licensesField.list.setAttribute('aria-label', 'Your licenses and certificates');
          function getLicenses() {
            var values = [];
            Array.prototype.forEach.call(
              licensesField.list.querySelectorAll('input'), function (rowInput) {
                var value = rowInput.value.trim();
                if (value && values.indexOf(value) === -1) values.push(value);
              });
            return values;
          }
          function renderLicenseRows(values) {
            licensesField.list.innerHTML = '';
            if (!values.length) {
              licensesField.list.appendChild(emptyListNote('No licenses added yet.'));
            }
            values.forEach(function (value, index) {
              var row = document.createElement('div');
              row.className = 'review-list-row';
              var rowInput = document.createElement('input');
              rowInput.type = 'text';
              rowInput.value = value;
              rowInput.setAttribute('aria-label', 'License or certificate');
              row.appendChild(rowInput);
              var remove = document.createElement('button');
              remove.type = 'button';
              remove.className = 'review-remove';
              remove.textContent = '\u00D7';
              remove.setAttribute('aria-label', 'Remove ' + value);
              remove.addEventListener('click', function () {
                var current = getLicenses();
                current.splice(index, 1);
                renderLicenseRows(current);
              });
              row.appendChild(remove);
              licensesField.list.appendChild(row);
            });
            if (licensesPanel) {
              Array.prototype.forEach.call(
                licensesPanel.querySelectorAll('.review-toggle-pill'),
                function (button) {
                  button.setAttribute('aria-pressed',
                    values.indexOf(button.getAttribute('data-license')) !== -1 ?
                      'true' : 'false');
                });
            }
          }
          var licensesAddRow = document.createElement('div');
          licensesAddRow.className = 'review-add-row';
          var licensesAddInput = document.createElement('input');
          licensesAddInput.type = 'text';
          licensesAddInput.placeholder = 'Add a license or certificate';
          licensesAddInput.setAttribute('aria-label', 'Add a license or certificate');
          licensesAddRow.appendChild(licensesAddInput);
          var licensesAddButton = document.createElement('button');
          licensesAddButton.type = 'button';
          licensesAddButton.className = 'review-add-button';
          licensesAddButton.textContent = 'Add';
          licensesAddRow.appendChild(licensesAddButton);
          licensesField.wrap.appendChild(licensesAddRow);
          function addLicenseFromInput() {
            var value = licensesAddInput.value.trim();
            if (!value) return;
            var current = getLicenses();
            if (current.indexOf(value) === -1) current.push(value);
            licensesAddInput.value = '';
            renderLicenseRows(current);
            licensesAddInput.focus();
          }
          licensesAddButton.addEventListener('click', addLicenseFromInput);
          licensesAddInput.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
              event.preventDefault();
              addLicenseFromInput();
            }
          });
          var licensesListButton = document.createElement('button');
          licensesListButton.type = 'button';
          licensesListButton.className = 'review-add-button';
          licensesListButton.textContent = 'Show available licenses';
          licensesListButton.setAttribute('aria-expanded', 'false');
          licensesField.wrap.appendChild(licensesListButton);
          var licensesPanel = document.createElement('div');
          licensesPanel.className = 'review-category-panel';
          licensesPanel.hidden = true;
          licensesField.wrap.appendChild(licensesPanel);
          licensesListButton.addEventListener('click', function () {
            licensesPanel.hidden = !licensesPanel.hidden;
            licensesListButton.setAttribute('aria-expanded',
              licensesPanel.hidden ? 'false' : 'true');
            licensesListButton.textContent = licensesPanel.hidden ?
              'Show available licenses' : 'Hide available licenses';
          });
          function renderAvailableLicenses() {
            if (!licensesPanel) return;
            var available = [];
            if (selectedCategories.indexOf('Captains') !== -1) {
              available = available.concat(LICENSE_OPTIONS.captain);
            }
            if (selectedCategories.indexOf('Captains') !== -1 ||
                selectedCategories.indexOf('Stews & Crew') !== -1) {
              available = available.concat(LICENSE_OPTIONS.crew);
            }
            licensesListButton.hidden = !available.length;
            licensesPanel.innerHTML = '';
            if (!available.length) {
              licensesPanel.hidden = true;
              return;
            }
            var heading = document.createElement('p');
            heading.className = 'review-category-group-name';
            heading.textContent = 'Available licenses \u2014 tap to add';
            licensesPanel.appendChild(heading);
            var optionsEl = document.createElement('div');
            optionsEl.className = 'review-pill-list';
            var current = getLicenses();
            available.forEach(function (license) {
              var button = togglePill(license, function () {
                var values = getLicenses();
                var at = values.indexOf(license);
                if (at === -1) values.push(license);
                else values.splice(at, 1);
                renderLicenseRows(values);
              });
              button.setAttribute('data-license', license);
              button.setAttribute('aria-pressed',
                current.indexOf(license) !== -1 ? 'true' : 'false');
              optionsEl.appendChild(button);
            });
            licensesPanel.appendChild(optionsEl);
          }
          addReviewHelp(licensesField.wrap,
            'List every license and certificate you hold \u2014 for example USCG Master 100 Ton, STCW Basic Safety Training, ENG1.');
          renderLicenseRows(licenseValues);
          renderAvailableLicenses();

          controls.experience = reviewField(servicesGrid, {
            name: 'experience', label: 'Experience', tag: 'textarea',
            rows: 3, wide: true, value: experienceValue(profile),
            placeholder: 'How long you have been doing this, and for what kind of clients.'
          });

          /* Locations: a visible list, one row per place. */
          var locationsField = listField(
            'Providing services at (locations, cities, countries)', true);
          locationsField.list.className = 'review-list';
          locationsField.list.setAttribute('aria-label', 'Where you provide services');
          function getLocations() {
            var values = [];
            Array.prototype.forEach.call(
              locationsField.list.querySelectorAll('input'), function (rowInput) {
                var value = rowInput.value.trim();
                if (value && values.indexOf(value) === -1) values.push(value);
              });
            return values;
          }
          function renderLocationRows(values) {
            locationsField.list.innerHTML = '';
            if (!values.length) {
              locationsField.list.appendChild(emptyListNote('No locations added yet.'));
            }
            values.forEach(function (value, index) {
              var row = document.createElement('div');
              row.className = 'review-list-row';
              var rowInput = document.createElement('input');
              rowInput.type = 'text';
              rowInput.value = value;
              rowInput.setAttribute('aria-label', 'Location where you provide services');
              row.appendChild(rowInput);
              var remove = document.createElement('button');
              remove.type = 'button';
              remove.className = 'review-remove';
              remove.textContent = '\u00D7';
              remove.setAttribute('aria-label', 'Remove ' + value);
              remove.addEventListener('click', function () {
                var current = getLocations();
                var removed = current.splice(index, 1)[0];
                selectedServicePins = selectedServicePins.filter(
                  function (pin) {
                    return !pinMatchesLocation(pin, removed);
                  });
                if (locationsPinSearch) {
                  locationsPinSearch.setExistingPins(selectedServicePins);
                }
                renderLocationRows(current);
              });
              row.appendChild(remove);
              locationsField.list.appendChild(row);
            });
          }
          var locationsAddRow = document.createElement('div');
          locationsAddRow.className = 'review-add-row';
          var locationsAddInput = document.createElement('input');
          locationsAddInput.type = 'text';
          locationsAddInput.placeholder = 'Add a location \u2014 city, neighborhood or country';
          locationsAddInput.setAttribute('aria-label', 'Add a location');
          locationsAddInput.setAttribute('list', 'review-location-suggestions');
          locationsAddRow.appendChild(locationsAddInput);
          var locationSuggestions = document.createElement('datalist');
          locationSuggestions.id = 'review-location-suggestions';
          KNOWN_AREAS.forEach(function (knownArea) {
            var suggestion = document.createElement('option');
            suggestion.value = knownArea;
            locationSuggestions.appendChild(suggestion);
          });
          locationsAddRow.appendChild(locationSuggestions);
          var locationsAddButton = document.createElement('button');
          locationsAddButton.type = 'button';
          locationsAddButton.className = 'review-add-button';
          locationsAddButton.textContent = 'Add';
          locationsAddRow.appendChild(locationsAddButton);
          locationsField.wrap.appendChild(locationsAddRow);
          function addLocationFromInput() {
            var value = locationsAddInput.value.trim();
            if (!value) return;
            var current = getLocations();
            if (current.indexOf(value) === -1) current.push(value);
            locationsAddInput.value = '';
            renderLocationRows(current);
            locationsAddInput.focus();
          }
          locationsAddButton.addEventListener('click', addLocationFromInput);
          locationsAddInput.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
              event.preventDefault();
              addLocationFromInput();
            }
          });
          addReviewHelp(locationsField.wrap,
            'Add every place you provide services, by typing above or by pin below. Listings show the area only \u2014 exact pins stay private until a booking is paid and confirmed.');
          renderLocationRows(locationValues);
          locationsPinSearch = createLocationSearch({
            inReview: true,
            title: 'Add a service area by pin',
            label: 'Search a service location',
            placeholder: 'City, neighborhood, venue or place you serve',
            existingPins: selectedServicePins,
            zoom: 13,
            confirmLabel: 'Add this location',
            help: 'The same search as the interview: pick a real ' +
              'place, use your current location, or tap the map, ' +
              'then add it. Each added place keeps its actual pin.',
            onConfirm: function (pin, api) {
              var locationLabel = pin.label;
              if ((locationLabel === 'Current location' ||
                   locationLabel === 'Pinned location') &&
                  pin.areaLabel && pin.areaLabel !== 'Area to confirm') {
                locationLabel = pin.areaLabel;
              } else if (pin.city &&
                  locationLabel.toLowerCase() !== pin.city.toLowerCase() &&
                  locationLabel.indexOf(pin.city) === -1) {
                locationLabel += ' \u2014 ' + pin.city;
              }
              pin.label = locationLabel;
              var current = getLocations();
              if (current.indexOf(locationLabel) === -1) {
                current.push(locationLabel);
                renderLocationRows(current);
              }
              var known = selectedServicePins.some(function (existing) {
                return Math.abs(existing.lat - pin.lat) < 0.00001 &&
                  Math.abs(existing.lng - pin.lng) < 0.00001 &&
                  existing.label === pin.label;
              });
              if (!known) selectedServicePins.push(pin);
              api.setExistingPins(selectedServicePins);
              api.clearCandidate('Added ' + locationLabel +
                ' \u2014 its pin is stored with your profile. ' +
                'Guests see ' + pin.areaLabel + ' only. Search ' +
                'again to add another place.');
            }
          });
          locationsField.wrap.appendChild(locationsPinSearch.element);

          controls.ownInventory = reviewField(servicesGrid, {
            name: 'own-inventory', label: 'Do you manage your own inventory?',
            tag: 'select', value: inventoryValue(profile, 'own'),
            options: [['', 'Select'], ['yes', 'Yes'], ['no', 'No']]
          });
          controls.othersInventory = reviewField(servicesGrid, {
            name: 'others-inventory', label: 'Do you work with others\u2019 inventory?',
            tag: 'select', value: inventoryValue(profile, 'others'),
            options: [['', 'Select'], ['yes', 'Yes'], ['no', 'No']]
          });

          /* Days and hours of operation. */
          var daysField = listField('Days of operation', true);
          daysField.wrap.tabIndex = -1;
          daysField.list.className = 'review-pill-list';
          daysField.list.setAttribute('aria-label', 'Days of operation');
          function renderDays() {
            daysField.list.innerHTML = '';
            var everyDay = togglePill('Every day', function () {
              selectedDays = selectedDays.length === 7 ? [] : DAY_NAMES.slice();
              renderDays();
            });
            everyDay.setAttribute('aria-pressed',
              selectedDays.length === 7 ? 'true' : 'false');
            daysField.list.appendChild(everyDay);
            DAY_NAMES.forEach(function (day) {
              var button = togglePill(day.slice(0, 3), function () {
                var at = selectedDays.indexOf(day);
                if (at === -1) selectedDays.push(day);
                else selectedDays.splice(at, 1);
                selectedDays = DAY_NAMES.filter(function (name) {
                  return selectedDays.indexOf(name) !== -1;
                });
                renderDays();
              });
              button.setAttribute('aria-label', day);
              button.setAttribute('aria-pressed',
                selectedDays.indexOf(day) !== -1 ? 'true' : 'false');
              daysField.list.appendChild(button);
            });
          }
          renderDays();
          addReviewHelp(daysField.wrap,
            'The days of the week you operate or are available.');
          controls.operatingHours = reviewField(servicesGrid, {
            name: 'operating-hours', label: 'Hours of operation',
            wide: true, required: true, value: profile.operatingHours || '',
            placeholder: 'For example: 9 AM\u20135 PM, evenings / nights, or 24/7',
            help: 'Tap a preset below, or type your own hours.'
          });
          var hoursPresets = document.createElement('div');
          hoursPresets.className = 'review-pill-list';
          var hoursPresetButtons = [];
          HOUR_OPTIONS.forEach(function (option) {
            var button = togglePill(option, function () {
              controls.operatingHours.value = option;
              controls.operatingHours.removeAttribute('aria-invalid');
              error.hidden = true;
              syncHoursPresets();
            });
            button.setAttribute('data-hours', option);
            hoursPresets.appendChild(button);
            hoursPresetButtons.push(button);
          });
          controls.operatingHours.parentNode.appendChild(hoursPresets);
          function syncHoursPresets() {
            hoursPresetButtons.forEach(function (button) {
              button.setAttribute('aria-pressed',
                controls.operatingHours.value.trim() ===
                  button.getAttribute('data-hours') ? 'true' : 'false');
            });
          }
          controls.operatingHours.addEventListener('input', syncHoursPresets);
          syncHoursPresets();

          controls.availability = reviewField(servicesGrid, {
            name: 'availability', label: 'Availability / response time', tag: 'textarea',
            rows: 2, wide: true, value: cleanCollected(profile.availability),
            placeholder: 'How fast you usually respond when a request matches you.'
          });
          controls.locationPermission = reviewField(servicesGrid, {
            name: 'location-permission', label: 'Location while providing a service',
            tag: 'select', value: profile.locationPermission || '',
            options: [['', 'Select'],
              ['while-providing', 'Allow while I provide a service'],
              ['not-now', 'Not now']]
          });
          controls.authority = reviewField(servicesGrid, {
            name: 'authority', label: 'Can you confirm bookings yourself?',
            tag: 'select',
            value: profile.authority === 'can confirm directly' ? 'direct' :
              profile.authority === 'needs approval to confirm' ? 'approval' :
              profile.authority === 'reseller' ? 'reseller' : '',
            options: [['', 'Select'], ['direct', 'Yes, I can confirm myself'],
              ['approval', 'Someone else approves'], ['reseller', 'I resell through partners']]
          });
          var finalLine = document.createElement('p');
          finalLine.className = 'review-final';
          finalLine.textContent = updating ?
            'Review your updates before saving \u2014 if you missed anything you would like us to know, you can add it now' :
            'Review before submitting your application \u2014 if you missed anything you would like us to know, you can add it now';
          form.appendChild(finalLine);
          var finalGrid = document.createElement('div');
          finalGrid.className = 'review-grid';
          form.appendChild(finalGrid);
          controls.additional = reviewField(finalGrid, {
            name: 'additional', label: 'Anything else (optional)',
            tag: 'textarea', rows: 3, wide: true,
            value: profile.notes.join('\n'),
            placeholder: 'Anything else you would like us to know\u2026'
          });

          form.appendChild(error);
          var submit = document.createElement('button');
          submit.type = 'submit';
          submit.className = 'chat-action review-submit';
          submit.textContent = updating ? 'Save updates' : 'Submit application';
          form.appendChild(submit);
          var waitlistNote = document.createElement('p');
          waitlistNote.className = 'review-waitlist-note';
          waitlistNote.textContent = updating ?
            'One application per phone number \u2014 these updates replace your previous details.' :
            'One application per phone number. Your application is pending while under review; once approved, you are on the waitlist.';
          form.appendChild(waitlistNote);

          controls.fullName.addEventListener('input', function () {
            if (!photoInput.files || !photoInput.files.length) {
              photoInitials.textContent = initialsFor(controls.fullName.value);
            }
          });
          photoInput.addEventListener('change', function () {
            var file = photoInput.files && photoInput.files[0];
            if (!file) return;
            if (file.type.indexOf('image/') !== 0) {
              showError('That file is not an image \u2014 please choose a photo.');
              photoInput.value = '';
              return;
            }
            if (file.size > 10 * 1024 * 1024) {
              showError('That photo is over 10 MB \u2014 please choose a smaller one.');
              photoInput.value = '';
              return;
            }
            error.hidden = true;
            var previousPhotoUrl = profile.photoUrl;
            profile.photoUrl = URL.createObjectURL(file);
            if (previousPhotoUrl && previousPhotoUrl !== profile.photoUrl) {
              URL.revokeObjectURL(previousPhotoUrl);
            }
            photoPreview.innerHTML = '';
            var img = document.createElement('img');
            img.src = profile.photoUrl;
            img.alt = '';
            photoPreview.appendChild(img);
            profile.photoName = file.name;
          });
          form.addEventListener('input', function (event) {
            if (event.target.removeAttribute) event.target.removeAttribute('aria-invalid');
            error.hidden = true;
          });

          form.addEventListener('submit', function (event) {
            event.preventDefault();
            if (!application) return;
            var values = {};
            Object.keys(controls).forEach(function (key) {
              values[key] = controls[key].value.trim();
            });
            values.categories = selectedCategories.join(', ');
            values.providingAt = getLocations().join('; ');
            values.licenses = getLicenses().join('\n');
            values.operatingDays = selectedDays.slice();
            values.operatingHours = controls.operatingHours.value.trim();
            var problems = [];
            function problem(control, message) {
              control.setAttribute('aria-invalid', 'true');
              problems.push({ control: control, message: message });
            }
            if (values.fullName.split(/\s+/).filter(Boolean).length < 2) {
              problem(controls.fullName, 'Please add your full name.');
            }
            var parsed = parseCategories(values.categories);
            if (parsed.unknown.length) {
              problem(categoriesAddButton,
                'I don\u2019t recognise \u201C' + parsed.unknown.join('\u201D, \u201C') +
                '\u201D as a Luiso category \u2014 check the spelling.');
            } else if (!parsed.categories.length) {
              problem(categoriesAddButton, 'Please add at least one category you offer.');
            }
            var primary = values.primary ? canonicalCategory(values.primary) : null;
            if (values.primary && (!primary || parsed.categories.indexOf(primary) === -1)) {
              problem(controls.primary, 'Your main category needs to be one of your categories above.');
            }
            if (!values.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
              problem(controls.email, 'Please add your email \u2014 we send updates on your application and on launch there.');
            }
            var phoneDigits = values.phone.replace(/\D/g, '');
            if (!values.phone || phoneDigits.length < 10 || phoneDigits.length > 15) {
              problem(controls.phone, 'Please add your phone number with area code.');
            }
            if (!values.whatsapp) {
              problem(controls.whatsapp, 'Is this number on WhatsApp?');
            }
            if (values.website &&
                !/^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(values.website)) {
              problem(controls.website, 'That website doesn\u2019t look complete.');
            }
            if (!values.homeCity) {
              problem(controls.homeCity, 'Please add the city where you live.');
            }
            if (!getLocations().length) {
              problem(locationsAddInput,
                'Please add at least one location where you provide services.');
            }
            if (!values.operatingDays.length) {
              problem(daysField.wrap,
                'Please tap the days of the week you operate or are available.');
            }
            if (!values.operatingHours) {
              problem(controls.operatingHours, 'Please add your hours of operation.');
            }
            if (problems.length) {
              showError(problems.map(function (item) { return item.message; }).join(' '));
              problems[0].control.focus();
              return;
            }

            if (values.website && !/^https?:\/\//i.test(values.website)) {
              values.website = 'https://' + values.website;
              controls.website.value = values.website;
            }
            application.role = values.role;
            profile.fullName = values.fullName;
            profile.email = values.email || null;
            profile.phone = values.phone || null;
            profile.whatsapp = values.whatsapp === 'yes';
            profile.homeCity = values.homeCity;
            profile.homeZip = values.homeZip || null;
            profile.homeZipSkipped = !values.homeZip;
            profile.company = values.company || null;
            profile.companySkipped = !values.company;
            profile.companyFunction = values.jobTitle || null;
            profile.website = values.website || null;
            profile.address = values.address || null;
            profile.addressConfirmed = !!values.address;
            profile.addressDeferred = !values.address && profile.addressDeferred;
            profile.addressPin = values.address && selectedAddressPin ?
              clonePin(selectedAddressPin) : null;
            if (profile.addressPin) {
              profile.addressPin.addressText = values.address;
            }
            profile.servicePins = selectedServicePins.filter(
              function (pin) {
                return getLocations().some(function (location) {
                  return pinMatchesLocation(pin, location);
                });
              }).map(clonePin);
            profile.categories = parsed.categories;
            profile.primary = primary || parsed.categories[0];
            profile.serviceDetails = values.serviceDetails || null;
            profile.licenses = getLicenses();
            profile.licenseNote = null;
            profile.strengths = values.bio || null;
            profile.experienceYears = null;
            profile.experienceNote = values.experience || null;
            profile.area = getLocations().join('; ') || null;
            if (isVipHostPath(profile)) {
              profile.venues = getLocations();
              profile.venue = profile.venues[0] || null;
            }
            profile.travel = null;
            profile.operatingDays = values.operatingDays.slice();
            profile.operatingHours = values.operatingHours || null;
            profile.operatingScheduleDeferred = false;
            profile.inventory =
              values.ownInventory === 'yes' && values.othersInventory === 'yes' ?
                'a mix of own and partner inventory' :
              values.ownInventory === 'yes' ? 'own inventory, as central agent' :
              values.othersInventory === 'yes' ? 'through other companies / partners' :
              values.ownInventory === 'no' && values.othersInventory === 'no' ?
                'no inventory' : null;
            profile.availability = values.availability || null;
            profile.locationPermission = values.locationPermission || null;
            profile.authority = values.authority === 'direct' ? 'can confirm directly' :
              values.authority === 'approval' ? 'needs approval to confirm' :
              values.authority === 'reseller' ? 'reseller' : null;
            profile.notes = values.additional ? [values.additional] : [];
            profile.summaryConfirmed = true;

            var record = application.phoneKey ?
              applicationsByPhone[application.phoneKey] : null;
            if (record) {
              record.role = application.role;
              record.profile = profile;
              record.phone = profile.phone || record.phone;
            }
            Array.prototype.forEach.call(
              form.querySelectorAll('input, select, textarea, button'),
              function (control) { control.disabled = true; });
            if (updating && record && record.submitted) {
              submit.textContent = 'Saved';
              showApplicationStatus(record, null,
                'Your details are updated \u2014 thank you.');
              return;
            }
            submit.textContent = 'Application pending';
            finishApplication(values.fullName);
          });

          messages.appendChild(form);
          messages.scrollTop = Math.max(0, form.offsetTop - messages.offsetTop - 18);
          heading.focus({ preventScroll: true });
          return form;
        }

        /* Submitting confirms, then leads straight to the
           applicant's profile — status pending at the top. */
        function finishApplication(submittedName) {
          var profile = application ? application.profile : null;
          var host = application ? application.role === 'host' : true;
          var firstName = submittedName ? submittedName.split(' ')[0] :
            profile && profile.fullName ? profile.fullName.split(' ')[0] : null;
          var categories = profile && profile.categories.length ?
            profile.categories.join(', ') : 'your categories';
          var finishPins = allProfilePins(profile || {});
          var pinText = finishPins.length ?
            '\n\nYour pin is stored on your profile \u2014 ' +
              finishPins.map(function (entry) {
                return entry.pin.label + ' (' + entry.pin.areaLabel + ')';
              }).join('; ') +
              '. That is what I match from; guests see the area ' +
              'only, and your exact pin is shared only after a ' +
              'booking is paid and confirmed.' :
            '\n\nNo pin yet \u2014 update your details from your ' +
              'profile to search for your address or service area ' +
              'and drop your actual pin, so I can match from it.';
          var updatesChannel = updatesChannelText(profile);
          var record = application && application.phoneKey ?
            applicationsByPhone[application.phoneKey] : null;
          if (!record) {
            record = {
              phone: profile ? profile.phone : null,
              phoneKey: application ? application.phoneKey : null,
              status: 'pending',
              submitted: false
            };
            if (record.phoneKey) {
              applicationsByPhone[record.phoneKey] = record;
            }
          }
          record.role = application ? application.role : record.role;
          record.profile = profile;
          record.phone = (profile && profile.phone) || record.phone;
          record.status = 'pending';
          record.submitted = true;
          addMessage('Thank you' + (firstName ? ', ' + firstName : '') +
            ' \u2014 your application is pending. It is under review, and once you are approved you will be on the waitlist with this full profile.' +
            '\n\nWe\u2019ll send you updates on your application and on launch \u2014 ' +
            updatesChannel + '.' +
            '\n\nHere is your profile \u2014 when Luiso is live, this is what I\u2019ll match from: only ' +
            (host ? 'requests' : 'gigs') + ' in ' + categories + ', ranked by fit.' +
            pinText +
            '\n\nIf you come back, log in with the same phone number to see your profile and update your details \u2014 please don\u2019t apply again.', 'from-luiso');
          application = null;
          statusRecord = record;
          chipsBar.hidden = true;
          input.placeholder = 'Ask about Luiso\u2026';
          renderApplicantProfile(record, null);
        }

        function renderOptionPicker(options) {
          var picker = document.createElement('div');
          picker.className = 'chat-picker';
          picker.setAttribute('role', 'group');
          picker.setAttribute('aria-label', 'Answer options');
          var label = document.createElement('p');
          label.className = 'chat-picker-label';
          label.textContent = 'Tap an answer \u2014 or type your own below.';
          picker.appendChild(label);
          var optionsEl = document.createElement('div');
          optionsEl.className = 'chat-picker-options';
          options.forEach(function (choice) {
            var option = document.createElement('button');
            option.type = 'button';
            option.className = 'chat-picker-option';
            option.textContent = choice.label;
            option.setAttribute('aria-pressed', 'false');
            option.addEventListener('click', function () {
              Array.prototype.forEach.call(picker.querySelectorAll('button'),
                function (button) { button.disabled = true; });
              option.setAttribute('aria-pressed', 'true');
              if (choice.value === '__picker__') {
                renderCategoryPicker();
                return;
              }
              addMessage(choice.label, 'from-user');
              processApplicationAnswer(choice.label, true);
            });
            optionsEl.appendChild(option);
          });
          picker.appendChild(optionsEl);
          messages.appendChild(picker);
          messages.scrollTop = messages.scrollHeight;
        }

        /* Tappable available responses where more than one can
           apply — categories of detail, licenses, areas, days
           and hours. Typing a free answer always works too. */
        function submitMultiSelection(question, selectedByGroup, flat) {
          var profile = application.profile;
          var key = question.key;
          if (key === 'operatingSchedule') {
            var days = (selectedByGroup.days || []).filter(function (day) {
              return day !== '__every_day__';
            });
            var hours = selectedByGroup.hours || [];
            profile.operatingDays = DAY_NAMES.filter(function (day) {
              return days.indexOf(day) !== -1;
            });
            profile.operatingHours = hours.indexOf('24/7') !== -1 ?
              '24/7' : hours.join(', ');
            profile.operatingScheduleDeferred = false;
            askNext('Got it \u2014 ' + formatOperatingSchedule(profile) + '.');
            return;
          }
          if (key.indexOf('detail:') === 0 || key.indexOf('followUp:') === 0) {
            extractFacts(flat.join(', '), key);
            if (flat.indexOf('A mix of both') !== -1 && !profile.inventory) {
              profile.inventory = 'a mix of own and partner inventory';
            }
            if (key.indexOf('detail:') === 0) {
              profile.detail[question.category] = flat.join(', ');
            } else {
              profile.followUp[question.category] = flat.join(', ');
            }
            askNext('Got it \u2014 ' + flat.join(', ') + '.');
            return;
          }
          if (key === 'licenses') {
            var chosen = flat.filter(function (license) { return license !== 'None yet'; });
            if (!chosen.length) {
              profile.licenseNote = 'None yet';
            } else {
              chosen.forEach(function (license) {
                if (profile.licenses.indexOf(license) === -1) profile.licenses.push(license);
              });
            }
            profile.licensesDone = true;
            askNext(chosen.length ? 'Got it \u2014 ' + chosen.join(', ') + '.' :
              'Understood \u2014 I\u2019ll note that on your profile.');
            return;
          }
          if (key === 'vipHandle') {
            profile.vipHandle = flat.join(', ');
            profile.detail['VIP Hosts'] = profile.vipHandle;
            askNext('Got it \u2014 ' + flat.join(', ') + '.');
            return;
          }
          if (key === 'area') {
            profile.area = flat.join(', ');
            if (flat.length > 1) profile.travel = 'serves other cities too';
            askNext('Got it \u2014 ' + flat.join(', ') + '.');
            return;
          }
          if (key === 'availability') {
            profile.availability = flat.join(', ');
            askNext('Got it \u2014 ' + flat.join(', ') + '.');
            return;
          }
          if (key === 'strengths') {
            profile.strengths = flat.join(', ');
            askNext('That helps me choose well.');
            return;
          }
          if (key === 'vipExtra') {
            profile.vipExtraDone = true;
            var extras = flat.filter(function (item) { return item !== 'Skip'; });
            if (extras.length && !profile.strengths) {
              profile.strengths = extras.join(', ');
            }
            askNext(extras.length ?
              'Thank you \u2014 that helps me match you well.' : 'No problem.');
            return;
          }
          processApplicationAnswer(flat.join(', '), true);
        }

        function renderMultiPicker(question) {
          var picker = document.createElement('div');
          picker.className = 'chat-picker';
          picker.setAttribute('role', 'group');
          picker.setAttribute('aria-label', 'Answer options');
          var label = document.createElement('p');
          label.className = 'chat-picker-label';
          label.textContent = question.multi.heading;
          picker.appendChild(label);
          var continueButton = document.createElement('button');
          continueButton.type = 'button';
          continueButton.className = 'chat-action';
          continueButton.textContent = 'Continue';
          continueButton.disabled = true;

          function selectedByGroup() {
            var selected = {};
            Array.prototype.forEach.call(
              picker.querySelectorAll('.chat-picker-option[aria-pressed="true"]'),
              function (option) {
                var groupId = option.getAttribute('data-group');
                if (!selected[groupId]) selected[groupId] = [];
                selected[groupId].push(option.getAttribute('data-value'));
              });
            return selected;
          }
          function refreshContinue() {
            var selected = selectedByGroup();
            var total = 0;
            var complete = true;
            question.multi.groups.forEach(function (group) {
              var count = (selected[group.id] || []).filter(function (value) {
                return value !== '__every_day__';
              }).length;
              total += count;
              if (question.requireEachGroup && !count) complete = false;
            });
            continueButton.disabled = !total || !complete;
            continueButton.textContent = total ?
              'Continue with ' + total + (total === 1 ? ' selected' : ' selected') :
              'Continue';
          }

          question.multi.groups.forEach(function (group) {
            var groupEl = document.createElement('div');
            groupEl.className = 'chat-picker-group';
            if (group.label) {
              var heading = document.createElement('p');
              heading.textContent = group.label;
              groupEl.appendChild(heading);
            }
            var optionsEl = document.createElement('div');
            optionsEl.className = 'chat-picker-options';
            group.options.forEach(function (choice) {
              var option = document.createElement('button');
              option.type = 'button';
              option.className = 'chat-picker-option';
              option.textContent = choice.label;
              option.setAttribute('aria-pressed', 'false');
              option.setAttribute('data-group', group.id);
              option.setAttribute('data-value', choice.value);
              option.addEventListener('click', function () {
                var pressed = option.getAttribute('aria-pressed') === 'true';
                if (choice.value === '__every_day__') {
                  Array.prototype.forEach.call(
                    optionsEl.querySelectorAll('.chat-picker-option'),
                    function (dayOption) {
                      dayOption.setAttribute('aria-pressed', pressed ? 'false' : 'true');
                    });
                } else {
                  option.setAttribute('aria-pressed', pressed ? 'false' : 'true');
                  var everyDay = optionsEl.querySelector(
                    '.chat-picker-option[data-value="__every_day__"]');
                  if (everyDay) {
                    var dayButtons = Array.prototype.filter.call(
                      optionsEl.querySelectorAll('.chat-picker-option'),
                      function (dayOption) {
                        return dayOption.getAttribute('data-value') !== '__every_day__';
                      });
                    var allPressed = dayButtons.every(function (dayOption) {
                      return dayOption.getAttribute('aria-pressed') === 'true';
                    });
                    everyDay.setAttribute('aria-pressed', allPressed ? 'true' : 'false');
                  }
                }
                refreshContinue();
              });
              optionsEl.appendChild(option);
            });
            groupEl.appendChild(optionsEl);
            picker.appendChild(groupEl);
          });

          continueButton.addEventListener('click', function () {
            var selected = selectedByGroup();
            var flat = [];
            question.multi.groups.forEach(function (group) {
              (selected[group.id] || []).forEach(function (value) {
                if (value !== '__every_day__') flat.push(value);
              });
            });
            if (!flat.length) return;
            Array.prototype.forEach.call(picker.querySelectorAll('button'),
              function (button) { button.disabled = true; });
            var summary = question.key === 'operatingSchedule' ?
              formatOperatingDays(selected.days) + ', ' + (selected.hours || []).join(', ') :
              flat.join(', ');
            addMessage(summary, 'from-user');
            application.transcript.push(summary);
            application.profile.allText =
              (application.profile.allText + ' ' + normText(summary)).trim();
            submitMultiSelection(question, selected, flat);
          });
          picker.appendChild(continueButton);
          messages.appendChild(picker);
          messages.scrollTop = Math.max(0, picker.offsetTop - messages.offsetTop - 84);
        }

        /* The interview's location search: company address,
           service area or venue. Confirming the pin stores the
           actual coordinates on the profile and moves the
           interview on; typing an answer below still works, and
           the card then closes. */
        function renderInterviewLocationSearch(question) {
          var profile = application.profile;
          var kind = question.locationSearch.kind;
          var configs = {
            'address': {
              title: 'Find the company address',
              label: 'Search for the company address',
              placeholder: 'Company, street address or place',
              initialQuery: profile.company || '',
              zoom: 16,
              confirmLabel: 'Use this pin',
              help: 'Real places appear as you type. Pick yours and ' +
                'the pin drops at the actual location \u2014 drag it ' +
                'to adjust. That pin is stored, not just the text.'
            },
            'service-area': {
              title: 'Pin where you serve',
              label: 'Search your main service area',
              placeholder: 'City, neighborhood or place you serve',
              zoom: 13,
              confirmLabel: 'Use this service pin',
              help: 'Pick the real place and the pin drops there. ' +
                'You can add more service areas and pins on the ' +
                'review form.'
            },
            'venue': {
              title: 'Find your venue',
              label: 'Search for the venue',
              placeholder: 'Venue name, street or city \u2014 e.g. E11EVEN Miami',
              zoom: 16,
              confirmLabel: 'Use this venue pin',
              help: 'Real venues appear as you type. Pick yours and ' +
                'the pin drops at the actual venue.'
            },
            'venue-more': {
              title: 'Find another venue',
              label: 'Search for the venue',
              placeholder: 'Venue name, street or city',
              zoom: 16,
              confirmLabel: 'Use this venue pin',
              help: 'Pin them one at a time, or type the full list below.'
            }
          };
          var config = configs[kind] || configs.address;
          config.interview = true;
          config.onConfirm = function (pin, api) {
            if (!application || !application.pending ||
                application.pending.key !== question.key) return;
            var currentProfile = application.profile;
            var summary = pin.label + ' \u2014 ' + pin.areaLabel;
            addMessage(summary, 'from-user');
            application.transcript.push(summary);
            currentProfile.allText =
              (currentProfile.allText + ' ' + normText(summary)).trim();
            api.complete('Pin stored on your profile: ' +
              formatCoords(pin) + '. Guests see ' + pin.areaLabel +
              ' only; your exact pin is shared only after a booking ' +
              'is paid and confirmed.');
            if (kind === 'address') {
              currentProfile.address = pin.addressText;
              currentProfile.addressPin = pin;
              currentProfile.addressConfirmed = true;
              currentProfile.addressDeferred = false;
              currentProfile.toVerify = currentProfile.toVerify.filter(
                function (item) {
                  return item !== 'full company address' &&
                    item !== 'complete address';
                });
              askNext('Perfect \u2014 pin dropped in ' + pin.areaLabel +
                '. I\u2019ve stored the actual pin for ' +
                (currentProfile.company || 'the company') +
                ', so I\u2019ll match from that location. Guests see ' +
                pin.areaLabel + ' only.');
            } else if (kind === 'service-area') {
              currentProfile.area = pin.areaLabel;
              addServicePin(currentProfile, pin);
              askNext('Perfect \u2014 service pin dropped in ' +
                pin.areaLabel + '. I\u2019ll match you from that pin; ' +
                'you can add more service areas and pins on the ' +
                'review form.');
            } else {
              var venueName = pin.label;
              var query = api.getQuery ? api.getQuery() : '';
              if (/^\d/.test(venueName) && query &&
                  !/^\d/.test(query)) {
                venueName = query.replace(/\s+/g, ' ').slice(0, 80);
              }
              addVenues(currentProfile, [venueName]);
              if (pin.city) currentProfile.venueCity = pin.city;
              var venuePin = clonePin(pin);
              venuePin.label = venueName;
              addServicePin(currentProfile, venuePin);
              if (kind === 'venue-more') {
                currentProfile.awaitingMoreVenues = false;
                currentProfile.venuesComplete = false;
              }
              askNext('Got it \u2014 ' + venueName + ' in ' +
                pin.areaLabel + ', pin dropped. Guests see the area only.');
            }
          };
          var search = createLocationSearch(config);
          messages.appendChild(search.element);
          return search;
        }

        /* Every question shows its available responses: a
           location search where a pin is needed, the category
           list, a multi-select list, or single taps. */
        function renderQuestionOptions(question) {
          if (!question) return;
          if (question.locationSearch) {
            renderInterviewLocationSearch(question);
          }
          if (question.categoryPicker) renderCategoryPicker();
          else if (question.multi) renderMultiPicker(question);
          else if (question.options) renderOptionPicker(question.options);
        }

        function scrollToLocationSearch() {
          var cards = messages.querySelectorAll('.location-search-interview');
          var card = cards[cards.length - 1];
          if (card) {
            messages.scrollTop = Math.max(0,
              card.offsetTop - messages.offsetTop - 96);
          }
          return card;
        }

        function renderCategoryPicker() {
          var profile = application.profile;
          var picker = document.createElement('div');
          picker.className = 'chat-picker';
          picker.setAttribute('role', 'group');
          picker.setAttribute('aria-label', 'Pick your categories');
          var pickerLabel = document.createElement('p');
          pickerLabel.className = 'chat-picker-label';
          pickerLabel.textContent = 'Tap every category you do \u2014 pick more than one, ' +
            'add as many as apply \u2014 or type in your own words below.';
          picker.appendChild(pickerLabel);
          var continueButton = document.createElement('button');
          continueButton.type = 'button';
          continueButton.className = 'chat-action';
          continueButton.textContent = profile.categories.length ?
            'Continue with ' + profile.categories.length +
              (profile.categories.length === 1 ? ' category' : ' categories') :
            'Continue';
          continueButton.disabled = !profile.categories.length;

          CATEGORY_GROUPS.forEach(function (group) {
            var groupEl = document.createElement('div');
            groupEl.className = 'chat-picker-group';
            var heading = document.createElement('p');
            heading.textContent = group.name;
            groupEl.appendChild(heading);
            var options = document.createElement('div');
            options.className = 'chat-picker-options';
            group.categories.forEach(function (category) {
              var option = document.createElement('button');
              option.type = 'button';
              option.className = 'chat-picker-option';
              option.textContent = category;
              option.setAttribute('aria-pressed',
                profile.categories.indexOf(category) !== -1 ? 'true' : 'false');
              option.addEventListener('click', function () {
                var pressed = option.getAttribute('aria-pressed') === 'true';
                option.setAttribute('aria-pressed', pressed ? 'false' : 'true');
                var count = picker.querySelectorAll(
                  '.chat-picker-option[aria-pressed="true"]').length;
                continueButton.disabled = !count;
                continueButton.textContent = count ?
                  'Continue with ' + count + (count === 1 ? ' category' : ' categories') :
                  'Continue';
              });
              options.appendChild(option);
            });
            groupEl.appendChild(options);
            picker.appendChild(groupEl);
          });

          continueButton.addEventListener('click', function () {
            var selected = [];
            Array.prototype.forEach.call(
              picker.querySelectorAll('.chat-picker-option[aria-pressed="true"]'),
              function (option) { selected.push(option.textContent); });
            if (!selected.length) return;
            Array.prototype.forEach.call(picker.querySelectorAll('button'),
              function (button) { button.disabled = true; });
            profile.categories = selected;
            profile.categoriesConfirmed = true;
            if (profile.primary && selected.indexOf(profile.primary) === -1) profile.primary = null;
            if (selected.length === 1) profile.primary = selected[0];
            Object.keys(profile.detail).forEach(function (category) {
              if (selected.indexOf(category) === -1) delete profile.detail[category];
            });
            addMessage(selected.join(', '), 'from-user');
            askNext('Got it \u2014 ' + selected.join(', ') + '.');
          });
          picker.appendChild(continueButton);
          messages.appendChild(picker);
          messages.scrollTop = Math.max(0, picker.offsetTop - messages.offsetTop - 84);
        }

        function disablePickers() {
          Array.prototype.forEach.call(messages.querySelectorAll('.chat-picker button'),
            function (button) { button.disabled = true; });
          Array.prototype.forEach.call(
            messages.querySelectorAll(
              '.location-search-interview input, ' +
              '.location-search-interview button'),
            function (control) { control.disabled = true; });
        }

        function askNext(prefix) {
          disablePickers();
          if (application && application.phoneKey &&
              applicationsByPhone[application.phoneKey]) {
            var record = applicationsByPhone[application.phoneKey];
            record.role = application.role || record.role;
            record.profile = application.profile;
            record.transcript = application.transcript;
          }
          var question = nextQuestion();
          if (!question) {
            finishApplication();
            return;
          }
          application.pending = question;
          var token = application.askToken = (application.askToken || 0) + 1;
          var typing = addMessage('\u00B7 \u00B7 \u00B7', 'from-luiso typing');
          typing.setAttribute('aria-hidden', 'true');
          window.setTimeout(function () {
            typing.remove();
            if (!application || application.askToken !== token) return;
            addMessage((prefix ? prefix + '\n\n' : '') + question.prompt, 'from-luiso');
            if (question.reviewForm) {
              renderReviewForm();
              input.placeholder = 'Edit the form above\u2026';
              return;
            }
            renderQuestionOptions(question);
            input.placeholder = 'Type your answer\u2026';
            if (question.locationSearch) {
              var locationCard = scrollToLocationSearch();
              var locationInput = locationCard ?
                locationCard.querySelector('.location-search-input') : null;
              if (locationInput) locationInput.focus({ preventScroll: true });
              else input.focus();
            } else {
              input.focus();
              /* Tall pickers position themselves at the prompt;
                 scrolling to the foot would hide the list. */
              if (!question.categoryPicker && !question.multi) {
                messages.scrollTop = messages.scrollHeight;
              }
            }
          }, reduceMotion ? 0 : 450);
        }

        function reaskPending(prefix) {
          var question = application.pending;
          if (question.key === 'review') {
            if (prefix) addMessage(prefix, 'from-luiso');
            var form = messages.querySelector('.review-form');
            if (form) {
              messages.scrollTop = Math.max(0, form.offsetTop - messages.offsetTop - 18);
            }
            return;
          }
          addMessage((prefix ? prefix + '\n\n' : '') + question.prompt, 'from-luiso');
          renderQuestionOptions(question);
          if (question.locationSearch) {
            scrollToLocationSearch();
          } else if (!question.categoryPicker && !question.multi) {
            messages.scrollTop = messages.scrollHeight;
          }
        }

        /* A question asked mid-interview gets a real answer, then
           the interview resumes where it left off. */
        function interviewQuestionAnswer(text) {
          var norm = normText(text);
          var isQuestion = /\?$/.test(text.trim()) ||
            /^(why|what|how|when|where|who|can|could|do|does|is|are|will)\b/.test(norm);
          if (!isQuestion) return null;
          if (hasPhrase(norm, ['why do you need', 'why the address', 'why my address', 'why location', 'why do you ask'])) {
            return 'For where you live, I only need the city and zip code to pin your area \u2014 never your exact home address, and your personal information stays private. For the company address, venue or service area, the location search drops your actual pin so I can match you to the right requests; guests see the area only, and your exact pin is shared only after a booking is paid and confirmed.';
          }
          if (hasPhrase(norm, ['saved', 'sent', 'stored', 'privacy', 'private', 'who sees', 'share my'])) {
            return 'This interview builds your waitlist profile \u2014 the entry I match from at launch. Your personal information stays private, contact details are only for updates on your application and on launch, and exact addresses are shared only after a booking is paid and confirmed.';
          }
          if (hasPhrase(norm, ['how will you match', 'how do you match', 'alert', 'alerts', 'how does matching', 'best fit', 'choose'])) {
            return 'I match a traveler\u2019s request against profiles like this one and alert only the people in that category and area \u2014 then judge fit by detail, experience, availability and how directly you can confirm. Unrelated requests never reach you.';
          }
          if (hasPhrase(norm, ['fee', 'fees', 'commission', 'cost', 'charge', 'pay', 'paid', 'price'])) {
            return 'That is confirmed before you join \u2014 where a venue or supplier pays Luiso a commission it is not added to the guest\u2019s price, and where no commission is paid a service fee may be added and shown before booking. The Terms in the footer have the summary.';
          }
          if (hasPhrase(norm, ['how long', 'many questions', 'almost done'])) {
            return 'Not long \u2014 I only ask what I still need to match you well, and I skip anything you have already told me.';
          }
          if (hasPhrase(norm, ['skip', 'later', 'rather not'])) return null;
          return null;
        }

        function vague(text) {
          var norm = normText(text);
          return /^(yes|yeah|yep|ok|okay|sure|stuff|things|everything|anything|whatever|idk|i don'?t know|not sure|a lot|lots|many|good|great|best|the best|all of it|all kinds|various)$/.test(norm);
        }

        function substantive(text, words) {
          return normText(text).split(' ').filter(Boolean).length >= (words || 3);
        }

        /* Understand one answer: hear every fact in it, check it
           against the pending question, clarify instead of
           storing nonsense, and move on only when it is answered. */
        function processApplicationAnswer(raw, alreadyShown) {
          var text = raw.trim();
          if (!text || !application) return;
          if (!alreadyShown) addMessage(text, 'from-user');
          disablePickers();
          var profile = application.profile;
          var pending = application.pending;
          var norm = normText(text);
          profile.allText = (profile.allText + ' ' + norm).trim();
          application.transcript.push(text);

          if (hasPhrase(norm, ['start over', 'restart', 'begin again'])) {
            if (application.mode === 'update') {
              reaskPending('There is one application per phone number, so there is nothing to start over \u2014 update your details on the form above instead.');
              return;
            }
            startApplication(application.role, null, {
              phone: application.phone, phoneKey: application.phoneKey
            });
            return;
          }
          if (/^(stop|cancel|quit|never mind|nevermind)$/.test(norm)) {
            var stoppedRecord = application.phoneKey ?
              applicationsByPhone[application.phoneKey] : null;
            if (application.mode === 'update' && stoppedRecord) {
              showApplicationStatus(stoppedRecord);
              return;
            }
            addMessage('No problem \u2014 interview stopped. Tap Apply and log in with the same phone number whenever you want to pick it up again.', 'from-luiso');
            application = null;
            panel.classList.remove('review-open');
            chipsBar.hidden = false;
            input.placeholder = 'Ask about Luiso\u2026';
            return;
          }

          var sideAnswer = interviewQuestionAnswer(text);
          if (sideAnswer) {
            reaskPending(sideAnswer);
            return;
          }

          /* The review form is where corrections happen now. */
          if (pending.key === 'review') {
            reaskPending('Your form is just above \u2014 edit any field there, then tap ' +
              (application.mode === 'update' ? 'Save updates' : 'Submit application') +
              ' when you\u2019re ready.');
            return;
          }

          /* Contact details volunteered on their own go on the
             review form; the interview question still stands. */
          if (pending.key !== 'phone' && pending.key !== 'email' && pending.key !== 'whatsapp' &&
              (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text) || /(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/.test(text))) {
            if (!substantive(text.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '').replace(/[\d\s().+-]/g, ''), 3)) {
              extractFacts(text, pending.key);
              reaskPending('Got it \u2014 I\u2019ll put that on your waitlist profile. Your contact details stay private, and are only for updates.');
              return;
            }
          }

          /* Add or remove a category at any point. */
          var addMatch = norm.match(/\b(?:also do|also offer|also provide|add|plus)\b/);
          var removeMatch = norm.match(/\b(?:remove|drop|delete|no longer do|not a|not an)\b/);
          if (pending.key !== 'functions' && (addMatch || removeMatch)) {
            var mentioned = detectCategories(text);
            var changed = false;
            mentioned.forEach(function (category) {
              if (removeMatch && !addMatch && profile.categories.indexOf(category) !== -1) {
                profile.categories = profile.categories.filter(function (c) { return c !== category; });
                delete profile.detail[category];
                changed = true;
              } else if (addMatch && profile.categories.indexOf(category) === -1) {
                profile.categories.push(category);
                changed = true;
              }
            });
            if (changed && profile.categories.length) {
              profile.categoriesConfirmed = true;
              askNext('Updated \u2014 your categories are now ' + profile.categories.join(', ') + '.');
              return;
            }
          }

          var learned = extractFacts(text, pending.key);
          var ack = learned.length ? 'Got it \u2014 ' + learned.join(', ') + '.' : 'Got it.';
          var attempts = application.attempts[pending.key] || 0;

          function clarify(message, onlyMessage) {
            application.attempts[pending.key] = attempts + 1;
            if (attempts >= 1) {
              if (pending.key === 'functions') {
                addMessage('Let\u2019s do it by tapping instead \u2014 pick everything you do:', 'from-luiso');
                renderCategoryPicker();
                return;
              }
              profile.toVerify.push(pending.key.replace(/^detail:/, '') + ' detail');
              if (pending.key === 'role') application.role = application.role || 'host';
              else if (pending.key === 'confirmCategories') profile.categoriesConfirmed = true;
              else if (pending.key === 'roleFit') profile.roleFitChecked = true;
              else if (pending.key === 'primary') profile.primary = profile.categories[0];
              else if (pending.key === 'relationship') profile.relationship = profile.relationship || 'owner';
              else if (pending.key === 'company') profile.companySkipped = true;
              else if (pending.key === 'authority') profile.authority = 'to confirm';
              else if (pending.key === 'inventory') profile.inventory = 'to confirm';
              else if (pending.key === 'area') profile.area = profile.area || 'area to confirm';
              else if (pending.key === 'areaTravel') profile.travelSkipped = true;
              else if (pending.key === 'experience') profile.experienceNote = 'to confirm';
              else if (pending.key === 'availability') profile.availability = 'to confirm';
              else if (pending.key === 'address') profile.addressDeferred = true;
              else if (pending.key === 'addressConfirm') profile.addressConfirmed = true;
              else if (pending.key === 'location') profile.locationPermission = 'not-now';
              else if (pending.key === 'strengths') profile.strengthsSkipped = true;
              else if (pending.key === 'review') profile.summaryConfirmed = true;
              else if (pending.key === 'name') profile.fullName = profile.fullName || 'Name to confirm';
              else if (pending.key === 'home') profile.homeCity = profile.homeCity || 'area to confirm';
              else if (pending.key === 'homeZip') profile.homeZipSkipped = true;
              else if (pending.key === 'companyFunction') profile.companyFunction = 'to confirm';
              else if (pending.key === 'vipVenue') { profile.venues = ['Venue to confirm']; profile.venue = 'Venue to confirm'; profile.venuesComplete = true; }
              else if (pending.key === 'vipOtherVenues' || pending.key === 'vipMoreVenues') { profile.venuesComplete = true; profile.awaitingMoreVenues = false; }
              else if (pending.key === 'vipHandle') profile.vipHandle = 'To confirm later';
              else if (pending.key === 'vipHome') { profile.homeCity = profile.homeCity || 'area to confirm'; profile.homeZipSkipped = true; }
              else if (pending.key === 'operatingSchedule') profile.operatingScheduleDeferred = true;
              else if (pending.key === 'vipExtra') profile.vipExtraDone = true;
              else if (pending.key === 'phone') profile.phoneDeferred = true;
              else if (pending.key === 'whatsapp') profile.whatsappDeferred = true;
              else if (pending.key === 'email') profile.emailDeferred = true;
              else if (pending.key === 'licenses') profile.licensesDone = true;
              else if (pending.key.indexOf('detail:') === 0) profile.detail[pending.category] = 'To confirm later';
              else if (pending.key.indexOf('followUp:') === 0) profile.followUp[pending.category] = 'To confirm later';
              askNext('I\u2019ll mark that to confirm with you later rather than keep asking.');
              return;
            }
            if (onlyMessage) {
              addMessage(message, 'from-luiso');
              renderQuestionOptions(pending);
              if (!pending.categoryPicker && !pending.multi) {
                messages.scrollTop = messages.scrollHeight;
              }
              return;
            }
            reaskPending(message);
          }
          function skip(message) {
            askNext(message || ack);
          }

          var skipWanted = /^(skip|pass|not now|later)$/.test(norm) || hasPhrase(norm, ['rather not say', 'prefer not to say', 'ask me later', 'do it later']);
          if (skipWanted && pending.key !== 'functions' && pending.key !== 'review' && pending.key !== 'location') {
            if (pending.key === 'operatingSchedule') {
              profile.operatingScheduleDeferred = true;
              skip('Understood \u2014 add your days and hours of operation on the review form at the end.');
              return;
            }
            if (pending.key === 'address') { profile.addressDeferred = true; skip('Understood \u2014 address after approval.'); return; }
            if (pending.key === 'strengths') { profile.strengthsSkipped = true; skip(); return; }
            if (pending.key === 'vipExtra') { profile.vipExtraDone = true; skip('No problem.'); return; }
            if (pending.key === 'company') { profile.companySkipped = true; skip(); return; }
            if (pending.key === 'areaTravel') { profile.travelSkipped = true; skip(); return; }
            if (pending.key.indexOf('detail:') === 0) {
              profile.detail[pending.category] = 'To confirm later';
              profile.toVerify.push(pending.category + ' detail');
              skip();
              return;
            }
            if (pending.key.indexOf('followUp:') === 0) {
              profile.followUp[pending.category] = 'To confirm later';
              skip();
              return;
            }
            if (pending.key === 'homeZip') { profile.homeZipSkipped = true; skip(); return; }
            if (pending.key === 'companyFunction') {
              profile.companyFunction = 'to confirm';
              profile.toVerify.push('function in the company');
              skip();
              return;
            }
            if (attempts >= 1) {
              profile.toVerify.push(pending.key);
              if (pending.key === 'area') profile.area = profile.area || 'area to confirm';
              if (pending.key === 'relationship') profile.relationship = 'owner';
              if (pending.key === 'experience') profile.experienceNote = 'to confirm';
              if (pending.key === 'availability') profile.availability = 'to confirm';
              if (pending.key === 'operatingSchedule') profile.operatingScheduleDeferred = true;
              if (pending.key === 'location') profile.locationPermission = 'not-now';
              if (pending.key === 'inventory') profile.inventory = 'to confirm';
              if (pending.key === 'authority') profile.authority = 'to confirm';
              if (pending.key === 'name') profile.fullName = 'Name to confirm';
              if (pending.key === 'home') profile.homeCity = 'area to confirm';
              if (pending.key === 'phone') profile.phoneDeferred = true;
              if (pending.key === 'whatsapp') profile.whatsappDeferred = true;
              if (pending.key === 'email') profile.emailDeferred = true;
              if (pending.key === 'licenses') profile.licensesDone = true;
              skip('I\u2019ll mark that to confirm later.');
              return;
            }
            application.attempts[pending.key] = attempts + 1;
            reaskPending('That one matters for matching, so I do need it \u2014 but a short answer is fine.');
            return;
          }

          switch (pending.key) {
            case 'role':
              if (hasPhrase(norm, ['helping', 'helper', 'gigs'])) application.role = 'helper';
              else if (hasPhrase(norm, ['hosting', 'host', 'offer'])) application.role = 'host';
              else { clarify('Which fits you?'); return; }
              skip('Perfect.');
              return;

            case 'name': {
              if (!profile.fullName) {
                var cleanedName = text.replace(/^(my name is|name is|i am|i'm|this is)\s+/i, '').trim();
                var nameWords = cleanedName.split(/\s+/).filter(function (w) { return /[A-Za-z]/.test(w); });
                if (nameWords.length < 2) {
                  if (profile.partialName && nameWords.length === 1) {
                    profile.fullName = profile.partialName + ' ' + cleanedName;
                  } else {
                    profile.partialName = cleanedName;
                    clarify('And your last name? I need your full name for the profile.', true);
                    return;
                  }
                } else {
                  profile.fullName = cleanedName.slice(0, 80);
                }
              }
              skip('Nice to meet you, ' + profile.fullName.split(' ')[0] + '.');
              return;
            }

            case 'functions': {
              var detected = detectCategories(text);
              if (!detected.length) {
                if (/\bbroker\b/.test(norm)) {
                  clarify('Broker of what \u2014 yachts, real estate, or private aviation? That decides which requests reach you.', true);
                } else if (/\bmanager\b/.test(norm)) {
                  clarify('Manager of what \u2014 properties, a venue, a team? Tell me what you manage and I\u2019ll place it.', true);
                } else if (/\bhost\b/.test(norm)) {
                  clarify('Host where \u2014 a club or venue as a VIP host, or hosting stays?', true);
                } else {
                  clarify('I want to place you in the right category so only relevant ' +
                    (application.role === 'host' ? 'requests' : 'gigs') +
                    ' reach you. What exactly do you do \u2014 for example, clean villas, drive guests, cook, run a boat, book tables? Or pick from the list.');
                }
                return;
              }
              profile.categories = detected;
              profile.categoriesConfirmed = false;
              if (detected.length === 1) profile.primary = detected[0];
              askNext(ack);
              return;
            }

            case 'confirmCategories':
              if (hasPhrase(norm, ['not right', 'wrong', 'change', 'missed', 'remove', 'add', 'also', 'no']) || detectCategories(text).length) {
                var corrected = detectCategories(text);
                if (corrected.length && hasPhrase(norm, ['also', 'add']) && !hasPhrase(norm, ['remove'])) {
                  corrected.forEach(function (c) {
                    if (profile.categories.indexOf(c) === -1) profile.categories.push(c);
                  });
                  profile.categoriesConfirmed = true;
                  askNext('Added \u2014 now ' + profile.categories.join(', ') + '.');
                } else if (corrected.length && !hasPhrase(norm, ['change', 'wrong', 'missed', 'remove', 'no'])) {
                  profile.categories = corrected;
                  profile.categoriesConfirmed = true;
                  askNext('Got it \u2014 ' + corrected.join(', ') + '.');
                } else {
                  addMessage('No problem \u2014 adjust it here:', 'from-luiso');
                  renderCategoryPicker();
                }
              } else if (hasPhrase(norm, ["that's right", 'thats right', "that's all", 'thats all', 'all i do', 'correct', 'yes', 'right', 'exactly', 'looks right', 'continue'])) {
                profile.categoriesConfirmed = true;
                skip('Perfect.');
              } else {
                clarify('Just so I alert you for the right work:');
              }
              return;

            case 'roleFit':
              profile.roleFitChecked = true;
              if (hasPhrase(norm, ['gigs', 'helper', 'helping'])) {
                profile.relationship = 'company';
                skip('Understood \u2014 gigs through a company.');
              } else if (hasPhrase(norm, ['hosting', 'offering', 'host', 'myself', 'my own'])) {
                application.role = 'host';
                skip('Then Hosting it is.');
              } else if (hasPhrase(norm, ['company'])) {
                profile.relationship = 'company';
                skip('Understood \u2014 gigs through a company.');
              } else {
                clarify('Which one fits?');
              }
              return;

            case 'primary': {
              var primaryMatch = profile.categories.filter(function (c) {
                return detectCategories(text).indexOf(c) !== -1 || normText(c) === norm;
              })[0];
              if (!primaryMatch) { clarify('Which is the main one?'); return; }
              profile.primary = primaryMatch;
              skip('Main category: ' + primaryMatch + '.');
              return;
            }

            case 'relationship':
              if (!profile.relationship && hasPhrase(norm, ['for a company', 'company'])) profile.relationship = 'company';
              if (!profile.relationship && hasPhrase(norm, ['own business', 'independent', 'owner'])) profile.relationship = 'owner';
              if (!profile.relationship) {
                clarify('Independent, your own business, or working for a company \u2014 which fits? It changes what I ask next.');
                return;
              }
              skip(ack);
              return;

            case 'company': {
              if (hasPhrase(norm, ['own name', 'no business name', 'no company', 'just me', 'my name', 'none'])) {
                profile.companySkipped = true;
                if (profile.relationship === 'company') profile.relationship = 'owner';
                skip('Understood \u2014 under your own name.');
                return;
              }
              if (!profile.company) {
                var cleaned = text.replace(/^(the\s+)?(company|business)\s+(is|name is)\s+/i, '')
                  .replace(/^it'?s\s+/i, '').trim();
                if (vague(cleaned) || cleaned.length < 2) {
                  clarify('What\u2019s the full company name?');
                  return;
                }
                if (/^[A-Z]{2,5}$/.test(cleaned) && attempts < 1) {
                  application.attempts[pending.key] = attempts + 1;
                  reaskPending('Is ' + cleaned + ' short for something? I need the full company name, exactly as it is.');
                  return;
                }
                profile.company = cleaned.slice(0, 80);
              }
              skip('Got it \u2014 ' + profile.company + '.');
              return;
            }

            case 'companyFunction':
              if (text.length > (profile.companyFunction || '').length) {
                if (vague(text) || !substantive(text, 1)) {
                  clarify('CEO, founder, broker, operations \u2014 what\u2019s your function there?');
                  return;
                }
                profile.companyFunction = text.slice(0, 220);
              }
              skip(profile.relationship === 'owner' ?
                'Thank you \u2014 that tells me how you run it.' : ack);
              return;

            case 'authority':
              if (hasPhrase(norm, ['approves', 'approval', 'someone else', "can't confirm", 'cannot confirm'])) profile.authority = 'needs approval to confirm';
              else if (hasPhrase(norm, ['confirm myself', 'i can confirm', 'myself', 'direct', 'accept'])) profile.authority = 'can confirm directly';
              else if (hasPhrase(norm, ['resell', 'reseller', 'partners'])) profile.authority = 'reseller';
              else if (!profile.authority) { clarify('Can you say yes to a booking yourself, or does someone else approve it first?'); return; }
              skip(ack);
              return;

            case 'inventory':
              if (hasPhrase(norm, ['mix', 'both'])) profile.inventory = 'a mix of own and partner inventory';
              else if (hasPhrase(norm, ['through', 'resellers', 'partners', 'not my own', 'not our own'])) profile.inventory = 'through other companies / partners';
              else if (hasPhrase(norm, ['own', 'central agent', 'direct', 'mine', 'ours'])) profile.inventory = 'own inventory, as central agent';
              else if (!profile.inventory) { clarify('Your own inventory as central agent, through other companies, or a mix?'); return; }
              skip(ack);
              return;

            case 'home': {
              var exactShared = /\b\d{1,6}\s+[A-Za-z0-9.'-]+(?:\s+[A-Za-z0-9.'-]+){0,4}\s+(st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|ln|lane|ct|court|hwy|highway|way|ter|terrace|pl|place)\b/i.test(text);
              if (!profile.homeCity) {
                var homeCandidates = [];
                KNOWN_AREAS.forEach(function (knownArea) {
                  var homeAt = phraseIndex(norm, knownArea);
                  if (homeAt !== -1) homeCandidates.push({ area: knownArea, at: homeAt });
                });
                homeCandidates.sort(function (x, y) {
                  return x.at - y.at || x.area.length - y.area.length;
                });
                var knownHome = homeCandidates.length ?
                  homeCandidates[homeCandidates.length - 1].area : null;
                if (knownHome) {
                  profile.homeCity = knownHome;
                } else {
                  var cleanedHome = text.replace(/^(i\s+)?(live in|live at|am from|from|home is in)\s+/i, '')
                    .replace(/\b\d{5}(?:-\d{4})?\b/g, '').trim();
                  if (exactShared && cleanedHome.indexOf(',') !== -1) {
                    var segments = cleanedHome.split(',').map(function (part) { return part.trim(); })
                      .filter(Boolean);
                    cleanedHome = segments.length > 1 ? segments[segments.length - 2] : segments[0];
                  }
                  cleanedHome = cleanedHome.replace(/,?\s*(FL|Florida|NY|New York|CA|California|TX|Texas|NV|Nevada|CO|Colorado)\s*$/i, '').trim();
                  if (vague(cleanedHome) || cleanedHome.length < 2) {
                    clarify('Which city do you live in?', true);
                    return;
                  }
                  profile.homeCity = cleanedHome.slice(0, 80);
                }
              }
              skip(exactShared ?
                'Thank you \u2014 your personal information is private. I only keep the city and zip code to pin your area, never your exact home address.' :
                'Got it \u2014 ' + profile.homeCity + (profile.homeZip ? ' ' + profile.homeZip : '') + '.');
              return;
            }

            case 'homeZip': {
              if (hasPhrase(norm, ['add it on the review form', 'review form', 'add it later'])) {
                profile.homeZipSkipped = true;
                skip('No problem \u2014 add it on the review form.');
                return;
              }
              var zipFound = text.match(/\b\d{5}(?:-\d{4})?\b/);
              if (zipFound) {
                profile.homeZip = zipFound[0];
              } else if (/^(no zip|no postal code|none)$/.test(norm)) {
                profile.homeZipSkipped = true;
              } else if (hasPhrase(norm, ['postal code'])) {
                var postal = text.replace(/.*postal code( is)?\s*/i, '').trim();
                if (postal && postal.length <= 12) profile.homeZip = postal;
                else profile.homeZipSkipped = true;
              } else {
                clarify('Which zip code is that in ' + (profile.homeCity || 'your city') + '?', true);
                return;
              }
              skip('Perfect \u2014 that pins your area.');
              return;
            }

            case 'area':
              if (!profile.area) {
                if (hasPhrase(norm, ['everywhere', 'anywhere', 'all over'])) {
                  clarify('Everywhere is hard to match \u2014 where are you based, and how far will you travel from there?');
                  return;
                }
                var cleanedArea = text.replace(/^(i\s+)?(cover|serve|work in|based in|operate in|am in|from)\s+/i, '').trim();
                if (vague(cleanedArea) || cleanedArea.length < 2) {
                  clarify('Which city or neighborhood are you based in?');
                  return;
                }
                profile.area = cleanedArea.slice(0, 80);
              }
              var knownServeAreas = KNOWN_AREAS.filter(function (knownArea) {
                return phraseIndex(norm, knownArea) !== -1;
              }).filter(function (knownArea, index, list) {
                return !list.some(function (other) {
                  return other !== knownArea && other.indexOf(knownArea) !== -1;
                });
              });
              if (knownServeAreas.length > 1) profile.area = text.slice(0, 100);
              if (!profile.travel) {
                if (hasPhrase(norm, ['other cities', 'travel', 'beyond', 'anywhere', 'too'])) profile.travel = 'serves other cities too';
                else if (hasPhrase(norm, ['locally', 'just around', 'only', 'local'])) profile.travel = 'just locally';
              }
              skip('Got it \u2014 ' + profile.area + (profile.travel ? ', ' + profile.travel : '') + '.');
              return;

            case 'areaTravel':
              if (hasPhrase(norm, ["don't travel", 'do not travel', 'stay local', 'stay around', 'just locally'])) profile.travel = 'just locally';
              else if (hasPhrase(norm, ['not local', 'other cities', 'travel', 'beyond', 'anywhere', 'willing'])) profile.travel = 'serves other cities too';
              else if (hasPhrase(norm, ['stay local', 'local', 'only', 'stay around'])) profile.travel = 'just locally';
              else if (!profile.travel) { clarify('Stay around ' + profile.area + ', or travel beyond it?'); return; }
              skip(ack);
              return;

            case 'experience':
              if (/^(less than 1 year|1\u20133 years|3\u20135 years|5\u201310 years|10\+ years)$/i.test(text.trim())) {
                profile.experienceYears = null;
                profile.experienceNote = text.trim();
                skip(ack);
                return;
              }
              if (!profile.experienceYears && !profile.experienceNote) {
                if (vague(text) || !substantive(text, 2)) {
                  clarify('Roughly how many years \u2014 and what kind of clients or settings? An estimate is fine.');
                  return;
                }
                profile.experienceNote = text.slice(0, 180);
              }
              skip(ack);
              return;

            case 'availability':
              if (vague(text) && !hasPhrase(norm, ['anytime'])) {
                clarify('How fast do you usually respond \u2014 within minutes, within an hour, same day?');
                return;
              }
              profile.availability = text.slice(0, 160);
              skip(ack);
              return;

            case 'operatingSchedule': {
              if (!profile.operatingDays.length || !profile.operatingHours) {
                clarify(!profile.operatingDays.length && !profile.operatingHours ?
                  'Which days of the week, and what hours do you operate or are you available?' :
                  !profile.operatingDays.length ?
                    'And which days of the week?' :
                    'And what hours \u2014 for example 9 AM\u20135 PM, evenings, or 24/7?', true);
                return;
              }
              profile.operatingScheduleDeferred = false;
              skip('Got it \u2014 ' + formatOperatingSchedule(profile) + '.');
              return;
            }

            case 'address': {
              if (hasPhrase(norm, ['after approval', 'give it later', 'confirm it later', 'confirm later', 'rather not', 'prefer not'])) {
                profile.addressDeferred = true;
                profile.addressPin = null;
                profile.toVerify.push('full company address');
                skip('Understood \u2014 I\u2019ll mark the full company address to confirm later. Guests would only see your area meanwhile.');
                return;
              }
              var missing = addressMissing(text);
              if (missing.length && attempts < 1) {
                application.attempts[pending.key] = attempts + 1;
                reaskPending('Almost \u2014 I still need ' + missing.join(' and ') + '. The full company address, exactly as it is \u2014 office number optional.');
                return;
              }
              profile.address = text.slice(0, 200);
              profile.addressPin = null;
              profile.addressConfirmed = false;
              if (missing.length) profile.toVerify.push('complete address');
              skip('Thank you.');
              return;
            }

            case 'addressConfirm':
              if (hasPhrase(norm, ['correct it', 'change', 'wrong', 'no'])) {
                profile.address = null;
                profile.addressPin = null;
                profile.addressConfirmed = false;
                askNext('Of course \u2014 let\u2019s fix it.');
              } else if (hasPhrase(norm, ['yes', 'right', 'correct', 'confirmed'])) {
                profile.addressConfirmed = true;
                skip('Thank you \u2014 pinned, and private until a booking is paid and confirmed.');
              } else {
                clarify('Is that address exactly right, or should we correct it?');
              }
              return;

            case 'location':
              if (hasPhrase(norm, ['not now', 'no', 'never', "don't allow"])) profile.locationPermission = 'not-now';
              else if (hasPhrase(norm, ['allow', 'while', 'yes', 'ok', 'fine'])) profile.locationPermission = 'while-providing';
              else { clarify('Allow location only while providing a service, or not now?'); return; }
              skip(ack);
              return;

            case 'vipVenue': {
              if (!profile.venues.length) {
                addVenues(profile, parseVenueList(text, profile));
                if (!profile.venues.length) {
                  clarify('Which venue \u2014 the club, restaurant or place where you host?', true);
                  return;
                }
              }
              skip('Got it \u2014 ' + profile.venues.join(', ') + '.');
              return;
            }

            case 'vipOtherVenues': {
              if (hasPhrase(norm, ['just this one', 'just these', 'only this one', 'only these', 'just here', 'only here']) ||
                  /^(no|nope|just|only)$/.test(norm)) {
                profile.venuesComplete = true;
                skip('Perfect \u2014 just ' + profile.venues.join(', ') + '.');
                return;
              }
              var otherVenues = addVenues(profile, parseVenueList(text, profile));
              if (otherVenues.length) {
                profile.venuesComplete = true;
                skip('Got it \u2014 ' + profile.venues.join(', ') + '.');
                return;
              }
              if (hasPhrase(norm, ['other venues too', 'yes', 'more', 'several', 'a few', 'also'])) {
                profile.awaitingMoreVenues = true;
                skip('Got it.');
                return;
              }
              clarify('Do you host at any other venues, or just this one?', true);
              return;
            }

            case 'vipMoreVenues': {
              var moreVenues = addVenues(profile, parseVenueList(text, profile));
              if (!moreVenues.length) {
                clarify('Which other venues do you host at? List them all.', true);
                return;
              }
              profile.awaitingMoreVenues = false;
              profile.venuesComplete = true;
              skip('Got it \u2014 ' + profile.venues.join(', ') + '.');
              return;
            }

            case 'vipHandle':
              if (!profile.vipHandle) {
                if (vague(text) || !substantive(text, 2)) {
                  clarify('Tables, access, reservations, guest lists \u2014 what do you handle there?', true);
                  return;
                }
                profile.vipHandle = text.slice(0, 220);
                profile.detail['VIP Hosts'] = profile.vipHandle;
              }
              skip(ack);
              return;

            case 'vipHome': {
              var exactVipHome = /\b\d{1,6}\s+[A-Za-z0-9.'-]+(?:\s+[A-Za-z0-9.'-]+){0,4}\s+(st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|ln|lane|ct|court|hwy|highway|way|ter|terrace|pl|place)\b/i.test(text);
              if (!profile.homeCity) {
                var vipHomeCandidates = [];
                KNOWN_AREAS.forEach(function (knownArea) {
                  var vipHomeAt = phraseIndex(norm, knownArea);
                  if (vipHomeAt !== -1) vipHomeCandidates.push({ area: knownArea, at: vipHomeAt });
                });
                vipHomeCandidates.sort(function (x, y) {
                  return x.at - y.at || x.area.length - y.area.length;
                });
                if (vipHomeCandidates.length) {
                  profile.homeCity = vipHomeCandidates[vipHomeCandidates.length - 1].area;
                } else {
                  var cleanedVipHome = text.replace(/^(i\s+)?(live in|live at|am from|from|home is in)\s+/i, '')
                    .replace(/\b\d{5}(?:-\d{4})?\b/g, '').replace(/[,\s]+$/, '').trim();
                  if (exactVipHome && cleanedVipHome.indexOf(',') !== -1) {
                    var vipSegments = cleanedVipHome.split(',').map(function (part) { return part.trim(); })
                      .filter(Boolean);
                    cleanedVipHome = vipSegments.length > 1 ? vipSegments[vipSegments.length - 2] : vipSegments[0];
                  }
                  cleanedVipHome = cleanedVipHome.replace(/,?\s*(FL|Florida|NY|New York|CA|California|TX|Texas|NV|Nevada|CO|Colorado)\s*$/i, '').trim();
                  if (vague(cleanedVipHome) || cleanedVipHome.length < 2) {
                    clarify('Which city do you live in? City and ZIP is enough.', true);
                    return;
                  }
                  profile.homeCity = cleanedVipHome.slice(0, 80);
                }
              }
              skip(exactVipHome ?
                'Thank you \u2014 your personal information is private. I only keep the city and ZIP code, never your exact home address.' :
                'Got it \u2014 ' + profile.homeCity + (profile.homeZip ? ' ' + profile.homeZip : '') + '.');
              return;
            }

            case 'vipExtra':
              profile.vipExtraDone = true;
              if (!vague(text) && substantive(text, 2)) {
                if (!profile.strengths) profile.strengths = text.slice(0, 220);
                if (!profile.experienceYears && !profile.experienceNote) {
                  profile.experienceNote = text.slice(0, 180);
                }
              }
              skip('Thank you \u2014 that helps me match you well.');
              return;

            case 'strengths':
              if (vague(text) || !substantive(text, 3)) {
                clarify('Give me something concrete I can judge by \u2014 a specialty, a kind of client, a result, how fast or how reliably you deliver.');
                return;
              }
              profile.strengths = text.slice(0, 220);
              skip('That helps me choose well.');
              return;

            case 'licenses': {
              if (/^(none|none yet|no licenses|no licence|not yet)$/.test(norm)) {
                profile.licenseNote = 'None yet';
                profile.licensesDone = true;
                skip('Understood \u2014 I\u2019ll note that on your profile.');
                return;
              }
              if (!profile.licenses.length && (vague(text) || !substantive(text, 2))) {
                clarify(licensePrompt(profile), true);
                return;
              }
              if (!profile.licenses.length) profile.licenseNote = text.slice(0, 300);
              profile.licensesDone = true;
              skip(profile.licenses.length ?
                'Got it \u2014 ' + profile.licenses.join(', ') + '.' : ack);
              return;
            }

            case 'phone': {
              var phoneDigitsAnswer = text.replace(/\D/g, '');
              if (!profile.phone || phoneDigitsAnswer.length >= 10) {
                if (phoneDigitsAnswer.length < 10 || phoneDigitsAnswer.length > 15) {
                  clarify('I need the full number with area code \u2014 for example, 305 555 0123.', true);
                  return;
                }
                var phoneAnswer = text.match(/(?:\+?\d[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/);
                profile.phone = phoneAnswer ? phoneAnswer[0] : text.trim().slice(0, 24);
              }
              skip('Got it \u2014 ' + profile.phone + '.');
              return;
            }

            case 'whatsapp':
              if (hasPhrase(norm, ['not on whatsapp', 'no whatsapp', "don't use whatsapp", 'do not use whatsapp']) ||
                  /^(no|nope|not really)$/.test(norm)) {
                profile.whatsapp = false;
              } else if (hasPhrase(norm, ['on whatsapp', 'whatsapp me', 'use whatsapp', 'using whatsapp']) ||
                  /^(yes|yeah|yep|sure)$/.test(norm)) {
                profile.whatsapp = true;
              } else {
                clarify('Is this number on WhatsApp?', true);
                return;
              }
              skip(profile.whatsapp ?
                'Perfect \u2014 updates will come by WhatsApp.' :
                'No problem \u2014 updates will come by email.');
              return;

            case 'email': {
              var emailAnswer = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
              if (!emailAnswer) {
                clarify('What\u2019s your email? We\u2019ll send updates on your application and on launch there.', true);
                return;
              }
              profile.email = emailAnswer[0];
              skip('Got it \u2014 ' + profile.email + '.');
              return;
            }

            case 'review':
              reaskPending('Your form is just above \u2014 edit any field there, then tap ' +
                (application.mode === 'update' ? 'Save updates' : 'Submit application') +
                ' when you\u2019re ready.');
              return;

            default:
              if (pending.key.indexOf('followUp:') === 0) {
                if (vague(text) || !substantive(text, 2)) {
                  clarify('Tell me a little more \u2014 it decides which requests fit you.');
                  return;
                }
                profile.followUp[pending.category] = text.slice(0, 220);
                skip(ack);
                return;
              }
              if (pending.key.indexOf('detail:') === 0) {
                if (vague(text) || !substantive(text, 3)) {
                  clarify('A little more detail helps me match you accurately.');
                  return;
                }
                profile.detail[pending.category] = text.slice(0, 220);
                skip(ack);
                return;
              }
              skip(ack);
          }
        }

        function startApplication(role, seedText, login) {
          login = login || {};
          statusRecord = null;
          otpLogin = null;
          resetChatForFlow('Type your answer\u2026');
          application = {
            role: role || null,
            profile: emptyProfile(),
            pending: null,
            attempts: {},
            transcript: [],
            phone: login.phone || null,
            phoneKey: login.phoneKey || null,
            mode: 'new'
          };
          if (login.phone) application.profile.phone = login.phone;
          if (login.phoneKey) {
            /* Reserve this number for this one application. A
               draft stays pending until it is submitted and
               reviewed; logging in again with the same number
               returns to it instead of starting a second one. */
            var record = applicationsByPhone[login.phoneKey] || {
              phone: login.phone,
              phoneKey: login.phoneKey,
              status: 'pending',
              submitted: false
            };
            record.role = application.role;
            record.profile = application.profile;
            record.transcript = application.transcript;
            record.phone = login.phone || record.phone;
            applicationsByPhone[login.phoneKey] = record;
          }
          addMessage('You\u2019re logged in' +
            (login.phone ? ' with ' + login.phone : '') +
            '.\nHosts and helpers apply through this interview \u2014 not just an email, a full profile I can match from at launch. Think of it as a conversation: tell me things in your own words, I\u2019ll listen and ask the next question from your answer, and at the end you\u2019ll review everything collected before submitting. After you submit, you will see your profile with its status at the top \u2014 pending while under review; once approved, you are on the list.', 'from-luiso');
          var prefix = null;
          if (seedText) {
            var profile = application.profile;
            profile.allText = normText(seedText);
            application.transcript.push(seedText);
            var detected = detectCategories(seedText);
            if (detected.length) {
              profile.categories = detected;
              if (detected.length === 1) profile.primary = detected[0];
            }
            var learned = extractFacts(seedText, 'functions');
            if (learned.length) prefix = 'I already noted: ' + learned.join(', ') + '.';
          }
          askNext(prefix);
        }

 var chatHistory = [];

        function ask(question) {
          var trimmed = question.trim();
          if (!trimmed) return;
          if (application) {
            processApplicationAnswer(trimmed, false);
            return;
          }
          var norm = normText(trimmed);
          if (otpLogin) {
            var typedDigits = trimmed.replace(/\D/g, '');
            if ((otpLogin.stage === 'phone' && typedDigits.length >= 10) ||
                (otpLogin.stage === 'code' && typedDigits.length >= 6)) {
              if (otpLogin.submitValue) otpLogin.submitValue(trimmed);
              return;
            }
            addMessage(trimmed, 'from-user');
            addMessage(otpLogin.stage === 'phone' ?
              'Enter your phone number in the login form above \u2014 one application per phone number, so a returning applicant sees their application instead of a new form.' :
              'Enter the 6-digit code in the login form above to continue.', 'from-luiso');
            if (otpLogin.focusField) otpLogin.focusField();
            return;
          }
          var askingHow = /^(how|what|where|can i|do i)\b/.test(norm) && /\?$/.test(trimmed);
          var wantsApply = hasPhrase(norm, ['apply', 'sign up', 'join as', 'become a host', 'become a helper', 'want to host', 'want to help', 'looking for gigs', 'want gigs', 'work as']);
          var selfDescription = /^(i am|i'm|im|we are|we're)\b/.test(norm) && detectCategories(trimmed).length;
          if (statusRecord && !askingHow) {
            if (hasPhrase(norm, ['my profile', 'show profile', 'view profile', 'see profile'])) {
              addMessage(trimmed, 'from-user');
              addMessage('Your profile is just above \u2014 your status is at the top, and you can update your details from there.', 'from-luiso');
              return;
            }
            if (hasPhrase(norm, ['update', 'edit my', 'change my details'])) {
              updateApplicationDetails(statusRecord);
              return;
            }
            if (!statusRecord.submitted &&
                hasPhrase(norm, ['continue', 'finish my', 'pick up'])) {
              continueApplication(statusRecord);
              return;
            }
            if (wantsApply || selfDescription) {
              addMessage(trimmed, 'from-user');
              addMessage('You already have an application with this phone number \u2014 your profile is just above. Update your details there instead of applying again.', 'from-luiso');
              return;
            }
          }
          if (!askingHow && (wantsApply || selfDescription)) {
            var role = hasPhrase(norm, ['helper', 'helping', 'gigs']) ? 'helper' :
              hasPhrase(norm, ['host', 'hosting']) ? 'host' : null;
            addMessage(trimmed, 'from-user');
            startOtpLogin(role, selfDescription || detectCategories(trimmed).length ? trimmed : null);
            return;
          }
          addMessage(trimmed, 'from-user');
          var typing = addMessage('\u00B7 \u00B7 \u00B7', 'from-luiso typing');
          typing.setAttribute('aria-hidden', 'true');
          window.setTimeout(function () {
            typing.remove();
            var reply = answer(trimmed);
            /* Only the joining answer gets the Join waitlist button. */
            typing = addMessage('\u00B7 \u00B7 \u00B7', 'from-luiso typing');
            typing.setAttribute('aria-hidden', 'true');
            var showReply = function (replyText, withJoinAction) {
              typing.remove();
              chatHistory.push({ role: 'user', content: trimmed });
              chatHistory.push({ role: 'assistant', content: replyText });
              addMessage(replyText, 'from-luiso', withJoinAction);
            };
            fetch('https://mdwirmjgwa.execute-api.us-east-1.amazonaws.com/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ message: trimmed, history: chatHistory, scope: (localStorage.getItem('luiso.auth.idToken') ? 'member' : 'landing-info') })
            }).then(function (response) {
              if (!response.ok) {
                throw new Error('Luiso brain API ' + response.status);
              }
              return response.json();
            }).then(function (data) {
              var liveReply = typeof data === 'string' ? data : data && (data.reply || data.message || data.response || data.text || data.answer || data.content || data.output);
              if (!liveReply) {
                throw new Error('Empty reply from Luiso brain API');
              }
              showReply(String(liveReply), false);
            }).catch(function () {
              showReply(reply, reply === JOIN);
            });
          }, reduceMotion ? 0 : 500);
        }


        function openChat() {
          panel.hidden = false;
          openButton.setAttribute('aria-expanded', 'true');
          if (!greeted) {
            greeted = true;
            addMessage('Hello — I\u2019m Luiso. Ask me what Luiso is, what you can book, or how to join \u2014 or tell me you want to host or help, and I\u2019ll log you in with your phone number and interview you.', 'from-luiso');
          }
          input.focus();
        }

        function closeChat() {
          panel.hidden = true;
          openButton.setAttribute('aria-expanded', 'false');
          openButton.focus();
        }

        openButton.addEventListener('click', function () {
          if (panel.hidden) openChat();
          else closeChat();
        });
        closeButton.addEventListener('click', closeChat);
        /* Apply — under the selector in the Hosting / Helping
           view, and on the Hosting / Helping path cards — opens
           this chat at the phone + code login, then the job
           interview for the position. A number that already has
           an application lands on its status instead.
           Traveling has no Apply — guests book. */
        Array.prototype.forEach.call(document.querySelectorAll('.path-apply, .view-apply'), function (button) {
          button.addEventListener('click', function () {
            startOtpLogin(button.getAttribute('data-apply-role'));
          });
        });
        panel.addEventListener('keydown', function (event) {
          if (event.key === 'Escape') closeChat();
        });

        form.addEventListener('submit', function (event) {
          event.preventDefault();
          ask(input.value);
          input.value = '';
          input.focus();
        });

        for (var c = 0; c < chips.length; c += 1) {
          chips[c].addEventListener('click', function () {
            ask(this.textContent);
          });
        }
      })();

(function () {
        /* Inside Luiso: the message bar opens the Ask Luiso chat
           already on the page, the menu bar switches between the
           five app pages, and every page ends in Join waitlist. */
        var askBar = document.getElementById('inside-ask');
        var chatOpen = document.getElementById('chat-open');
        var chatPanel = document.getElementById('chat-panel');
        var tabs = Array.prototype.slice.call(document.querySelectorAll('.inside-tab'));
        var waitlistSection = document.getElementById('waitlist');
        var waitlistEmail = document.getElementById('waitlist-email');
        var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        askBar.addEventListener('click', function () {
          /* Reuse the chat's own open button, so the greeting and
             focus behave exactly as they do from the corner. Only
             open — never toggle an open chat shut from here. */
          if (chatPanel.hidden) chatOpen.click();
        });

        function selectTab(tab, moveFocus) {
          tabs.forEach(function (item) {
            var selected = item === tab;
            item.setAttribute('aria-selected', selected ? 'true' : 'false');
            item.tabIndex = selected ? 0 : -1;
            document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
          });
          if (moveFocus) tab.focus();
        }

        tabs.forEach(function (tab, index) {
          tab.addEventListener('click', function () {
            selectTab(tab, false);
          });
          tab.addEventListener('keydown', function (event) {
            var next = null;
            if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
            else if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
            else if (event.key === 'Home') next = tabs[0];
            else if (event.key === 'End') next = tabs[tabs.length - 1];
            if (next) {
              event.preventDefault();
              selectTab(next, true);
            }
          });
        });

        function goToWaitlist() {
          chatPanel.hidden = true;
          chatOpen.setAttribute('aria-expanded', 'false');
          if (waitlistSection.offsetParent === null) {
            /* The Terms page is showing and the waitlist is hidden
               with the rest of the home page — routing to it brings
               the home page back and scrolls there. */
            window.location.hash = 'waitlist';
            window.setTimeout(function () {
              waitlistEmail.focus({ preventScroll: true });
            }, reduceMotion ? 50 : 650);
            return;
          }
          waitlistSection.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'center'
          });
          waitlistEmail.focus({ preventScroll: true });
        }

        Array.prototype.forEach.call(document.querySelectorAll('.inside-join'), function (button) {
          button.addEventListener('click', goToWaitlist);
        });
      })();

(function () {
        /* Traveling / Hosting / Helping slide selector. Traveling
           is the page exactly as it is; Hosting and Helping keep
           the same structure and switch the copy, the path
           examples and the Apply button to that path. The
           selector stays in place so visitors can slide between
           the three views — by tapping a segment, tapping Next,
           arrow keys, or swiping the selector on a phone. */
        var views = ['traveling', 'hosting', 'helping'];
        var labels = { traveling: 'Traveling', hosting: 'Hosting', helping: 'Helping' };
        var switchEl = document.getElementById('view-switch');
        var thumb = document.getElementById('view-thumb');
        var segments = Array.prototype.slice.call(
          switchEl.querySelectorAll('.view-segment'));
        var nextButton = document.getElementById('view-next');
        var applyButton = document.getElementById('view-apply');
        /* Copy that changes with the view carries its Hosting and
           Helping lines in data attributes; the Traveling line is
           the text already on the page, kept as it is. */
        var swappable = Array.prototype.slice.call(
          document.querySelectorAll('[data-host-text]'));
        swappable.forEach(function (el) {
          el.dataset.travelingText = el.textContent;
        });
        var current = 'traveling';

        function selectView(view, moveFocus) {
          current = view;
          var index = views.indexOf(view);
          document.body.setAttribute('data-view', view);
          thumb.style.transform = 'translateX(' + (index * 100) + '%)';
          segments.forEach(function (segment) {
            var selected = segment.getAttribute('data-view') === view;
            segment.setAttribute('aria-checked', selected ? 'true' : 'false');
            segment.tabIndex = selected ? 0 : -1;
            if (selected && moveFocus) segment.focus();
          });
          swappable.forEach(function (el) {
            el.textContent = view === 'hosting' ? el.dataset.hostText :
              view === 'helping' ? el.dataset.helpText :
              el.dataset.travelingText;
          });
          var next = views[(index + 1) % views.length];
          nextButton.setAttribute('aria-label', 'Next: ' + labels[next]);
          /* Traveling books, so it carries no Apply button. */
          applyButton.hidden = view === 'traveling';
          if (view !== 'traveling') {
            applyButton.setAttribute('data-apply-role',
              view === 'hosting' ? 'host' : 'helper');
            applyButton.setAttribute('aria-label',
              view === 'hosting' ? 'Apply as a host' : 'Apply as a helper');
            applyButton.textContent =
              view === 'hosting' ? 'Apply as a host' : 'Apply as a helper';
          }
        }

        segments.forEach(function (segment) {
          segment.addEventListener('click', function () {
            selectView(segment.getAttribute('data-view'), false);
          });
          segment.addEventListener('keydown', function (event) {
            var index = views.indexOf(current);
            var next = null;
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
              next = views[(index + 1) % views.length];
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
              next = views[(index + views.length - 1) % views.length];
            } else if (event.key === 'Home') {
              next = views[0];
            } else if (event.key === 'End') {
              next = views[views.length - 1];
            }
            if (next) {
              event.preventDefault();
              selectView(next, true);
            }
          });
        });

        nextButton.addEventListener('click', function () {
          selectView(views[(views.indexOf(current) + 1) % views.length], false);
        });

        /* Swipe the selector on a phone: left slides forward,
           right slides back, stopping at either end. */
        var touchStartX = null;
        var touchStartY = null;
        switchEl.addEventListener('touchstart', function (event) {
          touchStartX = event.changedTouches[0].clientX;
          touchStartY = event.changedTouches[0].clientY;
        }, { passive: true });
        switchEl.addEventListener('touchend', function (event) {
          if (touchStartX === null) return;
          var dx = event.changedTouches[0].clientX - touchStartX;
          var dy = event.changedTouches[0].clientY - touchStartY;
          touchStartX = null;
          touchStartY = null;
          if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
          var index = views.indexOf(current) + (dx < 0 ? 1 : -1);
          if (index >= 0 && index < views.length) {
            selectView(views[index], false);
          }
        }, { passive: true });
      })();

(function () {
        /* Terms & Conditions page (footer link, #terms) */
        var termsPage = document.getElementById('terms');
        var homeParts = [
          document.querySelector('.hero'),
          document.getElementById('slider'),
          document.querySelector('main'),
          document.querySelector('.eden'),
          document.querySelector('footer')
        ];
        function showTerms(show) {
          termsPage.hidden = !show;
          homeParts.forEach(function (part) { if (part) part.hidden = show; });
          if (show) {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            document.getElementById('terms-heading').focus({ preventScroll: true });
          }
        }
        function routeFromHash() {
          if (window.location.hash === '#terms') {
            showTerms(true);
          } else {
            var wasShowing = !termsPage.hidden;
            showTerms(false);
            if (wasShowing) {
              if (window.location.hash.length > 1) {
                var target = document.querySelector(window.location.hash);
                if (target) target.scrollIntoView();
              } else {
                window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
              }
            }
          }
        }
        window.addEventListener('hashchange', routeFromHash);
        routeFromHash();
      })();
}
