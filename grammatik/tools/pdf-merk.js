/* 암기 노트 「접어서 외우기」: 인쇄하기 직전에 Chrome 안에서 폭을 맞추고 쪽을 나눈다 (pdf-merk.py 가 읽는다)

   1. 칸 폭: 표마다 두 줄로 꺾이는 칸이 가장 적은 폭을 찾는다. 왼쪽 반과 오른쪽 반이 같은 폭을 쓴다.
      「외울 말 | 뜻 | 예문」이 한 줄에 들어가면 한 줄짜리 표를, 아니면 외울 말 밑에 뜻을 둔 두 줄짜리 표를 고른다(.alts).
   2. 자리 맞춤: 목록의 「독일어 | 해석」이 줄마다 같은 자리에서 시작하게 한다. 왼쪽과 오른쪽을 짝지어 재므로 두 반의 자리도 같다.
   3. 한 줄에 넣기: 넘치면 빈칸 → 글자 차례로 조금 줄이고, 그래도 넘치는 뜻과 예문만 두 줄로 나눈다.
   4. 쪽 나누기: 부록의 차례를 거의 지키면서 빈자리가 적게 담는다. 셋 넘게 떨어지면 벌점이 커진다. 결과는 늘 같다(난수의 씨앗이 정해져 있음).
   5. 줄 간격: 쪽 아래에 남는 자리를 글줄의 높이 · 표의 한 줄 위아래 · 주제 사이에 나눠 넓힌다. 답을 쓰는 칸과 줄도 함께 커진다.
   6. 차례를 채우고, 겹치거나 반쪽 밖으로 나간 글이 없는지 본다.
   끝나면 <html> 에 data-pdf-report 와 data-pdf-fit="1" 을 적는다. */
(function () {
  'use strict';
  var root = document.documentElement,
    PT = 96 / 72,
    OVER = [];
  function all(s, r) {
    return [].slice.call((r || document).querySelectorAll(s));
  }
  function over(tag, px, text, key) {
    OVER.push({ key: key || 'anhang', tag: tag, over: Math.round(px * 10) / 10, text: text.replace(/\s+/g, ' ').trim().slice(0, 60) });
  }

  function fit() {
    var RP = { shrunk: 0, min: 1, wrapped: 0, pages: 0, t: [], left: [] },
      D = window.D;
    var F = document.getElementById('flow');
    /* 0. 칸 폭 고르기: 두 줄로 넘어가는 칸과 줄인 글자가 가장 적은 폭을 찾는다(왼쪽과 오른쪽이 같은 폭을 쓴다) */
    var ls = all('.l', F);
    ls.forEach(function (e) {
      e.style.whiteSpace = 'nowrap';
    });
    var nat = new Map();
    ls.forEach(function (e) {
      var r = document.createRange();
      r.selectNodeContents(e);
      nat.set(e, r.getBoundingClientRect().width);
    });
    var lh = new Map();
    ls.forEach(function (e) {
      lh.set(e, parseFloat(getComputedStyle(e).lineHeight));
    });
    /* 줄이 바뀔 수 있는 자리마다 낱말의 시작과 끝: 폭을 바꿔 가며 줄 수를 그대로 센다 */
    var tok = new Map();
    ls.forEach(function (e) {
      var x0 = e.getBoundingClientRect().left,
        W = nat.get(e),
        T = [],
        a = 0,
        r = document.createRange(),
        tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT),
        t;
      while ((t = tw.nextNode())) {
        var v = t.nodeValue;
        for (var i = 0; i < v.length; i++)
          if (v[i] === ' ') {
            r.setStart(t, i);
            r.setEnd(t, i + 1);
            var b = r.getBoundingClientRect();
            if (b.width < 0.2) continue;
            if (b.left - x0 - a > 0.5) T.push([a, b.left - x0]);
            a = b.right - x0;
          }
      }
      if (W - a > 0.5) T.push([a, W]);
      tok.set(e, T);
    });
    function lines(T, w) {
      var n = 1,
        a = T.length ? T[0][0] : 0;
      for (var i = 0; i < T.length; i++)
        if (T[i][1] - a > w + 0.3 && T[i][0] > a) {
          n++;
          a = T[i][0];
        }
      return n;
    }
    function opt(tb) {
      var c0 = tb.style.getPropertyValue('--c').trim();
      if (!c0 || /\b(dc|fx)\b/.test(tb.className)) return { bad: 0 };
      var hs = all('.b>.r>.h', tb);
      if (!hs.length) return { bad: 0 };
      var n = hs[0].children.length;
      if (n < 2) return { bad: 0 };
      var gp = parseFloat(getComputedStyle(hs[0]).columnGap),
        W = hs[0].clientWidth - gp * (n - 1),
        grp = /grp/.test(tb.className),
        eq = /\beq\b/.test(tb.className);
      /* 칸마다 줄의 목록: [자연 폭, 줄 높이, 한 칸에 몇 개씩, 묶음 번호] */
      var R = hs.map(function (h) {
        return [].map.call(h.children, function (c) {
          var o = [],
            k = 0;
          [].forEach.call(c.children, function (x) {
            if (x.className.indexOf('it') === 0 && x.style.getPropertyValue('--n')) {
              var m = +x.style.getPropertyValue('--n');
              k++;
              [].forEach.call(x.children, function (y) {
                o.push([nat.get(y), lh.get(y), m, k]);
              });
            } else if (x.classList.contains('l'))
              o.push([
                nat.get(x),
                lh.get(x),
                1,
                0,
                /^\S+$/.test(x.textContent.trim()) && x.textContent.trim() !== '' && !x.querySelector('.gp'),
                tok.get(x),
                /\bex\b/.test(x.className)
              ]);
            else if (x.classList.contains('bx')) o.push([0, 17.3 * PT, 1, 0]);
          });
          return o;
        });
      });
      /* 칸마다 「앞말 | 해석」의 자리를 한 줄로 맞추는 데 필요한 폭 */
      var AL = [];
      for (var ac = 0; ac < n; ac++) {
        var dm = 0,
          tm0 = 0;
        hs.forEach(function (h) {
          all('.l.al', h.children[ac]).forEach(function (e) {
            if (e.parentNode.className.indexOf('it') === 0) return;
            var a = e.children[0],
              b = e.children[1];
            if (!a.classList.contains('mf') && !a.querySelector('.fill')) dm = Math.max(dm, a.getBoundingClientRect().width);
            if (!b.querySelector('.fill')) tm0 = Math.max(tm0, b.getBoundingClientRect().width);
          });
        });
        AL.push(dm && tm0 ? dm + tm0 + 7.5 * PT : 0);
      }
      var head = all('.hr>.h', tb)[0],
        hn = head
          ? [].map.call(head.children, function (c) {
              var r = document.createRange();
              r.selectNodeContents(c);
              return r.getBoundingClientRect().width;
            })
          : [];
      var bad = 0,
        last = {};
      function cost(w) {
        var H = [],
          pen = 0;
        bad = 0;
        for (var i = 0; i < R.length; i++) {
          var mx = 0;
          for (var c = 0; c < n; c++) {
            var s = 0,
              cell = R[i][c],
              g = {},
              av;
            for (var j = 0; j < cell.length; j++) {
              var q = cell[j];
              if (q[2] > 1) {
                av = (w[c] - gp * (q[2] - 1)) / q[2];
                g[q[3]] = (g[q[3]] || 0) + (q[0] > av * 1.12 ? 2 : 1);
                if (q[0] > av) pen += (q[0] / av - 1) * 60;
                g['n' + q[3]] = q;
              } else {
                var o = q[0] / w[c],
                  L = o <= 1.07 ? 1 : Math.max(2, q[5] ? lines(q[5], w[c]) : 1);
                if (o > 1.045) bad++;
                if (q[4] && o > 1) pen += 400 * (o - 1) + 40;
                if (o > 1) pen += o <= 1.07 ? (o - 1) * 90 : 7 + (L - 2) * (q[6] ? 16 : 4) + (q[6] ? 4 : 0);
                if (grp && c === 0) {
                  if (o > 1) pen += 60 + 200 * (o - 1);
                  continue;
                }
                s += L * q[1];
              }
            }
            for (var k in g) if (k[0] !== 'n') s += Math.ceil(g[k] / g['n' + k][2]) * g['n' + k][1];
            mx = Math.max(mx, s);
          }
          H.push(mx);
        }
        for (c = 0; c < hn.length; c++) if (hn[c] > w[c]) pen += (hn[c] - w[c]) * 3;
        for (c = 0; c < n; c++) if (AL[c] > w[c]) pen += 8 + (AL[c] - w[c]) * 1.2;
        last = {
          sum: H.reduce(function (a, b) {
            return a + b;
          }, 0),
          max: Math.max.apply(0, H),
          n: H.length,
          tall: H.filter(function (x) {
            return x > 22 * PT;
          }).length
        };
        var t = eq ? last.max * H.length : last.sum;
        return t + pen;
      }
      var w = getComputedStyle(hs[0]).gridTemplateColumns.split(' ').map(parseFloat),
        w0 = w.slice(),
        best = cost(w) + 0,
        st = [24, 12, 6, 3];
      st.forEach(function (d) {
        d *= PT;
        var go = true,
          it = 0;
        while (go && it++ < 40) {
          go = false;
          for (var i = 0; i < n; i++)
            for (var j = 0; j < n; j++) {
              if (i === j) continue;
              var v = w.slice();
              v[i] += d;
              v[j] -= d;
              if (v[j] < 15 * PT) continue;
              var k = cost(v) + 0.012 * Math.abs(v[0] - w0[0]);
              if (k < best - 0.4) {
                best = k;
                w = v;
                go = true;
              }
            }
        }
      });
      cost(w);
      tb.style.setProperty(
        '--c',
        w
          .map(function (x) {
            return x.toFixed(2) + 'px';
          })
          .join(' ')
      );
      last.bad = bad;
      return last;
    }
    /* 한 줄짜리로 들어가면 한 줄짜리를, 아니면 두 줄짜리를 쓴다 */
    RP.one = 0;
    RP.two = 0;
    all('.alts', F).forEach(function (a) {
      var c = [].slice.call(a.children),
        S = c[c.length - 1],
        s = opt(S),
        hS = (s.max + 7.4 * PT) * s.n,
        pick = S,
        best = hS * 0.88;
      for (var i = 0; i < c.length - 1; i++) {
        c[i].classList.remove('eq'); /* 예문이 둘인 줄만 두 줄 높이가 된다 */
        var r = opt(c[i]),
          h = 0;
        h = r.sum + r.n * 8.4 * PT;
        if (r.tall <= r.n * 0.34 && h < best) {
          best = h;
          pick = c[i];
        }
      }
      c.forEach(function (x) {
        if (x !== pick) x.remove();
      });
      if (pick === S) RP.two++;
      else {
        RP.one++;
        pick.classList.add('one');
      }
    });
    all('.tb', F).forEach(function (tb) {
      if (!tb.closest('.alts')) opt(tb);
    });
    ls = ls.filter(function (e) {
      return e.isConnected;
    });
    align();
    /* 목록의 자리 맞춤 */
    function align() {
      var gp = 6 * PT,
        CG = 8 * PT;
      all('.tb', F).forEach(function (tb) {
        var rs = all('.b>.r', tb),
          n = 0;
        rs.forEach(function (r) {
          n = Math.max(n, r.children[0].children.length);
        });
        var setD = function (x, d, sp) {
          [x.a, x.b].forEach(function (e) {
            if (sp) {
              e.style.gridColumn = '1 / -1';
              e.classList.add('spn');
            }
            e.style.setProperty('--d', d.toFixed(2) + 'px');
            e.classList.add('on');
          });
        };
        var fz = function (e, k) {
          e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * k + 'px';
        };
        for (var c = 0; c < n; c++) {
          var G = [];
          rs.forEach(function (r) {
            /* 왼쪽 말과 오른쪽 말을 짝지어, 두 쪽의 자리가 늘 같게 */
            var a = r.children[0].children[c],
              b = r.children[2].children[c];
            if (!a || !b) return;
            var y = all('.l.al', b);
            all('.l.al', a).forEach(function (e, i) {
              var e2 = y[i];
              if (!e2) return;
              var it = e.parentNode,
                isIt = it.className.indexOf('it') === 0,
                k = isIt ? +it.style.getPropertyValue('--n') : 1,
                g = G[G.length - 1];
              if (!isIt || !g || g.it !== it) {
                g = { it: it, k: k, W: it.clientWidth, x: [] };
                g.av = (g.W - CG * (k - 1)) / k;
                G.push(g);
              }
              var w = function (z, q) {
                var t = z.children[q];
                return t.querySelector('.fill') ? (q ? 40 * PT : 0) : t.getBoundingClientRect().width;
              };
              g.x.push({ a: e, b: e2, g: g, d: Math.max(w(e, 0), w(e2, 0)), t: Math.max(w(e, 1), w(e2, 1)) });
            });
          });
          if (!G.length) continue;
          /* 두 칸 목록에서 해석까지 한 칸에 안 들어가는 말이 더 많으면, 해석이 붙은 말은 모두 한 줄을 다 쓴다 */
          var K = [];
          G.forEach(function (g) {
            if (g.k > 1) K = K.concat(g.x);
          });
          var no = function (x) {
              return x.d + gp + x.t > x.g.av * 1.06 + 1;
            },
            all1 = /\baw\b/.test(tb.className) || K.filter(no).length * 2 > K.length;
          var place = function (g, sp) {
            var p = 0;
            [].forEach.call(g.it.children, function (ch) {
              var x = g.x.filter(function (z) {
                return z.a === ch;
              })[0];
              if (x && sp(x)) {
                if (p % g.k) p += g.k - (p % g.k);
                x.s = -1;
                p += g.k;
              } else {
                if (x) x.s = p % g.k;
                p++;
              }
            });
            return Math.ceil(p / g.k);
          };
          G.forEach(function (g) {
            if (g.k < 2) {
              g.x[0].s = 0;
              return;
            }
            if (all1) {
              place(g, function () {
                return true;
              });
              return;
            }
            var l0 = place(g, no);
            if (
              g.x.some(no) &&
              place(g, function () {
                return true;
              }) > l0
            )
              place(g, no);
          });
          var X = [];
          G.forEach(function (g) {
            X = X.concat(g.x);
          });
          var mx = function (L, k) {
              return L.reduce(function (m, x) {
                return Math.max(m, x[k]);
              }, 0);
            },
            D0 = 0;
          for (var s = 0; s < 4; s++) {
            var L = X.filter(function (x) {
              return x.s === s;
            });
            if (!L.length) continue;
            var av = Math.min.apply(
                0,
                L.map(function (x) {
                  return x.g.av;
                })
              ),
              D = mx(L, 'd'),
              tm = mx(L, 't');
            if (D + tm + gp > av && D + tm + gp <= av * 1.07) {
              /* 조금 모자라면 이 칸의 글자를 함께 줄여 자리를 맞춘다 */
              var z = ((av - gp - 1.5) / (D + tm)) * 0.995;
              D *= z;
              tm *= z;
              L.forEach(function (x) {
                x.d *= z;
                x.t *= z;
                fz(x.a, z);
                fz(x.b, z);
              });
              RP.shrunk += L.length;
              RP.min = Math.min(RP.min, z);
            }
            if (D + tm + gp > av)
              D = Math.max(
                av - tm - gp,
                mx(
                  L.filter(function (x) {
                    return x.d <= D * 0.87;
                  }),
                  'd'
                ),
                D * 0.8
              );
            D += 1;
            if (!s) D0 = D;
            L.forEach(function (x) {
              if (x.d <= D + 0.5 && D + gp + x.t <= av + 1) setD(x, D);
              else if (x.d <= D + 0.5 && D + gp + x.t * 0.86 <= av + 1) {
                var q = (av - gp - D) / x.t;
                [x.a, x.b].forEach(function (e) {
                  fz(e.children[1], q);
                });
                setD(x, D);
              } else if (x.d + gp + x.t <= av + 1) setD(x, Math.min(x.d + 1, av - gp - x.t));
              else if (x.g.k > 1) {
                var q2 = (av - gp - 1.5) / (x.d + x.t);
                fz(x.a, q2);
                fz(x.b, q2);
                setD(x, x.d * q2 + 0.5);
                RP.shrunk++;
                RP.min = Math.min(RP.min, q2);
              }
            });
          }
          var Z = X.filter(function (x) {
            return x.s === -1;
          });
          if (all1) {
            var zd = mx(Z, 'd') + 1,
              zt = mx(Z, 't');
            Z.forEach(function (x) {
              setD(x, zd + gp + x.t <= x.g.W + 1 ? zd : x.d + 1, true);
            });
          } else
            G.forEach(function (g) {
              var L = g.x.filter(function (x) {
                return x.s === -1;
              });
              if (!L.length) return;
              var d = mx(L, 'd') + 1;
              if (d < D0) d = D0;
              L.forEach(function (x) {
                setD(x, d + gp + x.t <= g.W + 1 ? d : x.d + 1, true);
              });
            });
        }
      });
    }
    /* 1. 한 줄에 맞추기: 넘치면 글자를 조금 줄이고, 많이 넘치는 예문과 뜻만 두 줄로 */
    ls.forEach(function (e) {
      /* 두세 칸 목록에서 유난히 긴 말은 두 칸을 쓴다 */
      if (
        !e.classList.contains('on') &&
        e.parentNode.className.indexOf('it') === 0 &&
        e.scrollWidth > e.clientWidth * 1.12 &&
        +e.parentNode.style.getPropertyValue('--n') > 1
      )
        e.style.gridColumn = 'span 2';
    });
    var m = ls.map(function (e) {
      return [e.scrollWidth, e.clientWidth];
    });
    ls.forEach(function (e, i) {
      var a = m[i][0],
        b = m[i][1];
      if (a <= b + 0.5) return;
      var o = a / b,
        dc = e.closest('.dc'),
        wrapOK = !dc && (/\b(ex|ko|sm|tr|lab|mk)\b/.test(e.className) || (!e.closest('.it') && /\b(de|dn)\b/.test(e.className)));
      var g = all('.gp', e);
      if (g.length) {
        /* 빈칸이 있는 줄은 빈칸부터 줄인다 */
        var t = 0;
        g.forEach(function (x) {
          t += x.offsetWidth;
        });
        var need = a - b + 2,
          k = Math.max(0.74, 1 - need / t);
        g.forEach(function (x) {
          x.dataset.w = x.style.width;
          if (!x.classList.contains('fill')) x.style.width = Math.min(x.offsetWidth, Math.max(17 * PT, x.offsetWidth * k)) + 'px';
        });
        a = e.scrollWidth;
        if (a <= b + 0.5) return;
        o = a / b;
      }
      var lim = wrapOK ? 1.07 : 1.2;
      if (o <= lim) {
        var z = (parseFloat(getComputedStyle(e).fontSize) / o) * (g.length ? 0.975 : 0.99);
        e.style.fontSize = z + 'px';
        for (var q = 0; q < 4 && e.scrollWidth > e.clientWidth + 0.3; q++) {
          z *= (e.clientWidth / e.scrollWidth) * 0.992;
          e.style.fontSize = z + 'px';
        }
        RP.shrunk++;
        RP.min = Math.min(RP.min, 1 / o);
        if (e.scrollWidth > e.clientWidth + 1.5) over('글자를 줄여도 칸보다 김', e.scrollWidth - e.clientWidth, e.textContent);
        return;
      }
      if (wrapOK) {
        e.style.whiteSpace = 'normal';
        e.style.textWrap = 'balance';
        RP.wrapped++;
        if (e.scrollWidth > e.clientWidth + 1.5) over('두 줄로 나눠도 칸보다 김', e.scrollWidth - e.clientWidth, e.textContent);
        return;
      }
      over('칸보다 김', a - b, e.textContent);
      e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) / 1.2 + 'px';
    });
    /* 칸 전체를 비운 자리는 왼쪽 답과 같은 높이로. e: 글줄 하나에 더한 높이(--e, pt) */
    function boxes(root, e) {
      all('.tb .b .bx:not(.full)', root).forEach(function (x) {
        var r = x.closest('.r'),
          L = all('.l[data-x="' + x.dataset.x + '"]', r.children[0]);
        if (!L.length) return;
        var a = L[0].getBoundingClientRect().top,
          b = L[L.length - 1].getBoundingClientRect().bottom;
        x.style.height = b - a > (20 + e) * PT ? b - a + 1 * PT + 'px' : '';
      });
    }
    boxes(F, 0);
    /* 규칙을 떠올려 적는 상자의 줄을 고르게 놓는다. 마지막 줄이 상자의 아랫선에 붙거나 잘리지 않게 */
    function ruled(root, e) {
      all('.nt.w', root).forEach(function (x) {
        var L = all('.wl', x),
          h = x.getBoundingClientRect().bottom - L[0].getBoundingClientRect().top - 7 * PT,
          n = Math.max(1, Math.min(L.length, Math.round(h / ((17.5 + e) * PT))));
        L.forEach(function (w, i) {
          w.style.height = h / n + 'px';
          w.style.display = i < n ? '' : 'none';
        });
      });
    }
    /* 왼쪽은 한 줄인데 오른쪽만 두 줄이 된 문장 */
    all('.tb .b>.r', F).forEach(function (r) {
      [].forEach.call(r.children[0].children, function (cc, ci) {
        var x = all('.l', cc),
          y = all('.l', r.children[2].children[ci]);
        if (x.length !== y.length) return;
        x.forEach(function (e, i) {
          var f = y[i];
          if (e.style.whiteSpace === 'normal' || f.style.whiteSpace !== 'normal') return;
          f.style.whiteSpace = 'nowrap';
          f.style.fontSize = getComputedStyle(e).fontSize;
          var g = all('.gp', f),
            t = 0;
          g.forEach(function (z) {
            t += z.offsetWidth;
          });
          if (t) {
            var k = Math.max(0.8, 1 - (f.scrollWidth - f.clientWidth + 1.5) / t);
            g.forEach(function (z) {
              z.style.width = Math.min(z.offsetWidth, Math.max(17 * PT, z.offsetWidth * k)) + 'px';
            });
          }
          var o = f.scrollWidth / f.clientWidth;
          if (o > 1.08) {
            /* 그래도 안 되면 왼쪽도 두 줄로 */
            [e, f].forEach(function (z) {
              z.style.fontSize = '';
              z.style.whiteSpace = 'normal';
              z.style.textWrap = 'balance';
            });
            g.forEach(function (z) {
              if (z.dataset.w) z.style.width = z.dataset.w;
            });
            return;
          }
          if (o > 1.002) f.style.fontSize = (parseFloat(getComputedStyle(f).fontSize) / o) * 0.985 + 'px';
        });
      });
    });
    /* 쪽 아래에 남는 자리를 줄과 줄 사이에 나눈다. t = 0 이면 그대로, 1 이면 가장 넓게(EM · AM).
       주제 사이가 먼저 벌어지고, 글줄의 높이와 표의 한 줄 위아래가 함께 는다. 답을 쓰는 칸과 줄도 같이 커진다(pdf-merk.css 의 --e · --a) */
    function spread(bd, n) {
      var top = bd.getBoundingClientRect().top,
        HB = bd.getBoundingClientRect().height,
        g0 = bd.style.gap,
        lo = 0,
        hi = 1;
      function set(t) {
        bd.style.setProperty('--e', (EM * t).toFixed(3) + 'pt');
        bd.style.setProperty('--a', (AM * t).toFixed(3) + 'pt');
        bd.style.gap = (n > 1 ? G0 + (G1 - G0) * Math.min(1, t * 5) : 0) + 'px';
        boxes(bd, EM * t);
        return bd.lastElementChild.getBoundingClientRect().bottom - top;
      }
      if (set(0.02) > HB) {
        bd.style.removeProperty('--e');
        bd.style.removeProperty('--a');
        boxes(bd, 0);
        bd.style.gap = g0;
        RP.t.push(0);
        return;
      }
      if (set(1) <= HB) lo = 1;
      else {
        for (var i = 0; i < 10; i++) {
          var m = (lo + hi) / 2;
          if (set(m) <= HB) lo = m;
          else hi = m;
        }
      }
      var left = HB - set(lo);
      ruled(bd, EM * lo);
      if (n > 1) bd.style.gap = Math.min(G2, parseFloat(bd.style.gap) + left / (n - 1)) + 'px';
      RP.t.push(lo);
      RP.left.push((HB - (bd.lastElementChild.getBoundingClientRect().bottom - top)) / PT);
    }
    /* 2. 쪽 나누기: 부마다 새 쪽에서 시작하고, 묶음은 나누지 않는다 */
    var H = 503 * PT,
      G0 = 15 * PT,
      G1 = 32 * PT,
      G2 = 42 * PT,
      EM = 9,
      AM = 12,
      T = all('.tp', F),
      by = {};
    T.forEach(function (t, i) {
      (by[t.dataset.p] = by[t.dataset.p] || []).push({ e: t, i: i, k: t.querySelector('h3').firstChild.textContent, h: t.getBoundingClientRect().height });
    });
    var out = document.getElementById('out'),
      no = D.front || 0,
      base = D.base || 0 /* 전체 교재 끝에 붙일 때 앞에 있는 쪽 수: 찍는 쪽 번호에 더한다 */,
      toc = [];
    Object.keys(by).forEach(function (p) {
      /* 원본의 차례를 거의 지키면서(한 묶음이 옮기는 거리를 벌점으로 셈) 쪽 수가 적은 차례를 찾는다. 결과는 늘 같다 */
      var L = by[p],
        n = L.length,
        seed = 7,
        rnd = function () {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
      function cutUp(A) {
        /* 이 차례에서 쪽 수가 가장 적고 빈자리가 고른 나눔 */
        var best = [[0, 0, -1]],
          i,
          j;
        for (i = 1; i <= n; i++) {
          best[i] = null;
          var s = 0;
          for (j = i - 1; j >= 0; j--) {
            s += A[j].h + (j < i - 1 ? G0 : 0);
            if (s > H && j < i - 1) break;
            var c = best[j];
            if (!c) continue;
            var f = Math.max(0, H - s) / H,
              v = [c[0] + 1, c[1] + (i === n ? 0 : f * f), j];
            if (!best[i] || v[0] < best[i][0] || (v[0] === best[i][0] && v[1] < best[i][1])) best[i] = v;
          }
        }
        return best;
      }
      function score(A) {
        var b = cutUp(A)[n],
          m = 0,
          q = 0;
        A.forEach(function (x, i) {
          var d = Math.abs(i - (x.i - L0));
          m += d > 2 ? d + (d - 2) * 2 : d;
        }); /* 셋 넘게 떨어지면 관련 있는 표와 멀어진다 */
        for (var i = 0; i < n; i++)
          for (var k = i + 1; k < n; k++)
            if (A[i].k === A[k].k) {
              if (A[i].i > A[k].i) q += 50;
              else q += (k - i - 1) * 3;
            }
        return b[0] * 9 + b[1] * 0.8 + m + q;
      }
      var L0 = L[0].i,
        A = L.slice(),
        cur = score(A),
        top = A.slice(),
        bs = cur;
      for (var it = 0, N = n > 2 ? 9000 : 0; it < N; it++) {
        var B = A.slice(),
          x = Math.floor(rnd() * n),
          y = Math.max(0, Math.min(n - 1, x + Math.floor(rnd() * 9) - 4));
        if (x === y) continue;
        var z = B.splice(x, 1)[0];
        B.splice(y, 0, z);
        var sc = score(B),
          T0 = 4 * (1 - it / N) + 0.05;
        if (sc <= cur || rnd() < Math.exp((cur - sc) / T0)) {
          A = B;
          cur = sc;
          if (sc < bs - 1e-9) {
            bs = sc;
            top = B.slice();
          }
        }
      }
      L = top;
      var best = cutUp(L),
        pages = [];
      for (var i = n; i > 0; i = best[i][2]) pages.unshift(L.slice(best[i][2], i));
      pages.forEach(function (g) {
        g.sort(function (a, b) {
          return a.i - b.i;
        });
      });
      /* 앞선 묶음이 든 쪽을 앞으로. 같은 제목이 이어지는 것(접속법 II · 1/2 · 2/2)은 차례를 바꾸지 않는다 */
      for (var done = false; !done;) {
        done = true;
        for (var q = 0; q + 1 < pages.length; q++) {
          var P1 = pages[q],
            P2 = pages[q + 1];
          if (
            P1[0].i > P2[0].i &&
            !P1.some(function (x) {
              return P2.some(function (y) {
                return x.k === y.k && x.i < y.i;
              });
            })
          ) {
            pages[q] = P2;
            pages[q + 1] = P1;
            done = false;
          }
        }
      }
      pages.forEach(function (g) {
        no++;
        var s = 0;
        g.forEach(function (x) {
          s += x.h;
        });
        var free = H - s - (g.length - 1) * G0;
        if (free < -1)
          over(
            '한 쪽보다 긴 주제',
            -free,
            g
              .map(function (x) {
                return x.e.querySelector('h3').textContent;
              })
              .join(' / ')
          );
        var gap = g.length > 1 ? Math.min(G1, G0 + Math.max(0, free) / (g.length - 1)) : 0;
        var d = document.createElement('div');
        d.className = 'pg';
        d.id = 'p' + no;
        d.dataset.p = p;
        var P = D.parts[p];
        d.innerHTML =
          '<div class="fold"></div><div class="hd"><div><img src="' +
          D.logo +
          '"><span class="br">SODA Syntalab</span><span class="pill">암기 노트</span>' +
          '<span class="pn2">' +
          p +
          ' ' +
          P[0] +
          '<em lang="de">' +
          P[1] +
          '</em></span></div><i></i>' +
          '<div><span class="dt">공부한 날<u></u>월<u></u>일</span><span class="dt rv">복습할 날<i>1</i><u></u><i>3</i><u></u><i>7</i><u></u></span></div></div>' +
          '<div class="bd"></div><div class="ft"><div>' +
          (D.back || '<a href="#toc">↑ 차례</a>') +
          '<span></span></div><i></i><div><span></span><span>Sophia Deutsch Akademie<b>' +
          (base + no) +
          '</b></span></div></div>';
        var bd = d.querySelector('.bd');
        bd.style.gap = gap + 'px';
        g.forEach(function (x) {
          bd.appendChild(x.e);
          var h = x.e.querySelector('h3');
          toc.push({
            p: +p,
            no: no,
            id: x.e.id,
            m: h.children[0].textContent,
            s: (h.querySelector('.ts') || { textContent: '' }).textContent,
            n: (h.querySelector('.tp-n') || { textContent: '' }).textContent
          });
        });
        out.appendChild(d);
        spread(bd, g.length);
      });
    });
    F.remove();
    RP.toc = toc;
    /* 3. 차례 */
    var box = all('.toc-l');
    if (box.length) {
      var seen = {};
      toc.forEach(function (t) {
        var key = t.p + t.m + t.s;
        if (seen[key]) {
          seen[key].to = t.no;
          return;
        }
        seen[key] = t;
        t.to = t.no;
      });
      box.forEach(function (bx) {
        var ps = bx.dataset.p.split(','),
          html = '';
        ps.forEach(function (p) {
          if (!D.parts[p]) return;
          var L = toc.filter(function (t) {
            return t.p == p && seen[t.p + t.m + t.s] === t;
          });
          html +=
            '<div class="tg"><a class="th" href="#p' +
            L[0].no +
            '"><b>' +
            p +
            '</b>' +
            D.parts[p][0] +
            '<em lang="de">' +
            D.parts[p][1] +
            '</em></a>' +
            L.map(function (t) {
              return (
                '<a class="te" href="#p' +
                t.no +
                '"><i></i><span>' +
                t.m.replace(/&/g, '&amp;') +
                (t.s ? '<small>' + t.s + '</small>' : '') +
                '</span><b>' +
                (base + t.no) +
                (t.to > t.no ? '–' + (base + t.to) : '') +
                '</b></a>'
              );
            }).join('') +
            '</div>';
        });
        bx.innerHTML = html;
        all('.th', bx).forEach(function (e) {
          if (e.scrollWidth > e.clientWidth + 0.5) e.querySelector('em').remove();
        });
        all('.te span', bx).forEach(function (e) {
          if (e.scrollWidth > e.clientWidth + 0.5) {
            var s = e.querySelector('small');
            if (s) s.remove();
            var q = e.clientWidth / e.scrollWidth;
            if (q < 0.85) {
              e.style.whiteSpace = 'normal';
              e.style.lineHeight = '11pt';
            } else if (q < 1) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * q * 0.985 + 'px';
          }
        });
        /* 차례의 줄도 네 칸에 들어가는 만큼 넓힌다(부는 칸 사이에서 나뉘지 않는다) */
        for (var tl = 17; tl > 13.2; tl -= 0.1) {
          bx.style.setProperty('--tl', tl.toFixed(1) + 'pt');
          if (bx.scrollWidth <= bx.clientWidth + 1) break;
        }
        if (tl <= 13.2) bx.style.removeProperty('--tl');
        if (bx.scrollWidth > bx.clientWidth + 1) over('차례가 넘침', bx.scrollWidth - bx.clientWidth, '차례');
      });
    }
    RP.pages = no;
    return RP;
  }

  /* 겹친 글, 접는 자리나 여백으로 나간 글, 쪽 아래로 넘친 글 */
  function look() {
    all('.pg').forEach(function (p) {
      var Q = p.getBoundingClientRect(),
        R = [],
        key = p.id.slice(1) + '쪽',
        i,
        j,
        a,
        b,
        w,
        h;
      all('.bd .l,.bd h3 > span,.bd .nt:not(.w),.bd .nt.w .nh,.bd .hr .c', p).forEach(function (e) {
        var r = document.createRange(),
          q,
          x0,
          x1,
          y0,
          y1,
          left;
        r.selectNodeContents(e);
        q = [].filter.call(r.getClientRects(), function (c) {
          return c.width > 0.5 && c.height > 0.5;
        });
        if (!q.length) return;
        x0 =
          Math.min.apply(
            0,
            q.map(function (c) {
              return c.left;
            })
          ) - Q.left;
        x1 =
          Math.max.apply(
            0,
            q.map(function (c) {
              return c.right;
            })
          ) - Q.left;
        y0 =
          Math.min.apply(
            0,
            q.map(function (c) {
              return c.top;
            })
          ) - Q.top;
        y1 =
          Math.max.apply(
            0,
            q.map(function (c) {
              return c.bottom;
            })
          ) - Q.top;
        left = x0 < Q.width / 2;
        if (x0 < (left ? 33.9 : 439.9) * PT - 1.5) over('반쪽의 왼쪽 밖', (left ? 33.9 : 439.9) * PT - x0, e.textContent, key);
        if (x1 > (left ? 402 : 808) * PT + 1.5) over('반쪽의 오른쪽 밖', x1 - (left ? 402 : 808) * PT, e.textContent, key);
        if (y1 > 562 * PT) over('쪽 아래', y1 - 562 * PT, e.textContent, key);
        R.push([x0, x1, y0, y1, e]);
      });
      for (i = 0; i < R.length; i++)
        for (j = i + 1; j < R.length; j++) {
          a = R[i];
          b = R[j];
          if (a[4].contains(b[4]) || b[4].contains(a[4])) continue;
          w = Math.min(a[1], b[1]) - Math.max(a[0], b[0]);
          h = Math.min(a[3], b[3]) - Math.max(a[2], b[2]);
          if (w > 1.5 && h > 5) over('겹친 글', w, a[4].textContent.slice(0, 28) + ' / ' + b[4].textContent.slice(0, 28), key);
        }
    });
  }
  /* 부마다 왼쪽 반의 글. pdf-merk.py 의 check_words 가 원본과 견준다 */
  function leftText() {
    var out = {};
    all('.pg[data-p]').forEach(function (p) {
      var tw,
        n,
        s = '';
      all('.bd .r:not(.t2)', p).forEach(function (r) {
        tw = document.createTreeWalker(r.children[0], NodeFilter.SHOW_TEXT);
        while ((n = tw.nextNode())) {
          var e = n.parentNode.closest('.l,.nh,p,.nx,.t,.g,.c');
          s += (e !== leftText.last ? ' ' : '') + n.nodeValue;
          leftText.last = e;
        }
      });
      out[p.dataset.p] = (out[p.dataset.p] || '') + ' ' + s;
    });
    return out;
  }

  function run() {
    try {
      var failed = [],
        n = all('.tp').length,
        rp,
        ref;
      document.fonts.forEach(function (f) {
        if (f.status === 'error') failed.push(f.family + ' ' + f.weight);
      });
      if (failed.length) throw new Error('글꼴을 불러오지 못함: ' + failed.join(', '));
      rp = fit();
      look();
      ref = document.querySelector('.ft a');
      root.setAttribute(
        'data-pdf-report',
        JSON.stringify({
          over: OVER,
          small: [],
          toc: rp.toc,
          pages: rp.pages,
          left: leftText(),
          n: {
            tp: n,
            one: rp.one,
            two: rp.two,
            fs: rp.shrunk,
            min: rp.min,
            br: rp.wrapped,
            wide: rp.t.filter(Boolean).length,
            left: Math.round(Math.max.apply(0, rp.left))
          },
          ref: ref.getBoundingClientRect().width
        })
      );
    } catch (e) {
      root.setAttribute('data-pdf-error', String((e && e.stack) || e));
    }
    root.setAttribute('data-pdf-fit', '1');
  }
  new Promise(function (res) {
    if (document.readyState === 'complete') res();
    else
      window.addEventListener('load', function () {
        res();
      });
  })
    .then(function () {
      return document.fonts.ready;
    })
    .then(run, run);
})();
