/* 내 명패 사진 바꾸기 — 프로필 편집의 「사진 바꾸기」가 실제로 동작합니다.
   고른 사진은 400×400 정사각으로 잘라 브라우저에 저장하고(localStorage),
   내 아바타(글자 '무') 전부에 바로 적용합니다. 서버 업로드는 없습니다. */
(function () {
  var KEY = 'bf-me-photo';
  var MY_INITIAL = '무';

  function isMine(el) {
    return el.textContent.trim() === MY_INITIAL;
  }

  function reset(el) {
    if (el.dataset.photoApplied !== '1') return;
    el.style.backgroundImage = '';
    el.style.backgroundSize = '';
    el.style.backgroundPosition = '';
    el.style.color = '';
    delete el.dataset.photoApplied;
  }

  function apply(url) {
    document.querySelectorAll('.avatar').forEach(reset);
    if (!url) return;
    document.querySelectorAll('.avatar').forEach(function (el) {
      if (!isMine(el)) return;
      el.style.backgroundImage = 'url("' + url + '")';
      el.style.backgroundSize = 'cover';
      el.style.backgroundPosition = 'center';
      el.style.color = 'transparent';
      el.dataset.photoApplied = '1';
    });
  }

  function crop(file, done) {
    var img = new Image();
    var reader = new FileReader();
    reader.onload = function () {
      img.onload = function () {
        var size = 400;
        var canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        var ctx = canvas.getContext('2d');
        var side = Math.min(img.width, img.height);
        ctx.drawImage(
          img,
          (img.width - side) / 2,
          (img.height - side) / 2,
          side,
          side,
          0,
          0,
          size,
          size
        );
        done(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function save(url) {
    try {
      if (url) localStorage.setItem(KEY, url);
      else localStorage.removeItem(KEY);
    } catch (e) {
      alert('사진을 저장하지 못했습니다. 더 작은 사진으로 다시 해 주세요.');
      return false;
    }
    return true;
  }

  function wire() {
    var btn = Array.prototype.find.call(
      document.querySelectorAll('button'),
      function (b) {
        return b.textContent.trim() === '사진 바꾸기';
      }
    );
    if (!btn || btn.dataset.photoWired === '1') return;
    btn.dataset.photoWired = '1';
    btn.type = 'button';

    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    document.body.appendChild(input);

    btn.addEventListener('click', function () {
      input.click();
    });

    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      input.value = '';
      if (!file) return;
      if (!/^image\//.test(file.type)) {
        alert('사진 파일만 올릴 수 있습니다.');
        return;
      }
      crop(file, function (url) {
        if (save(url)) apply(url);
      });
    });

    var clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'btn sm';
    clear.textContent = '기본 사진으로';
    clear.style.marginLeft = '6px';
    clear.addEventListener('click', function () {
      save(null);
      apply(null);
    });
    btn.parentNode.appendChild(clear);
  }

  function boot() {
    var saved = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch (e) {}
    if (saved) apply(saved);
    wire();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // 프로필 편집 화면이 나중에 열려도 버튼이 붙도록
  new MutationObserver(function () {
    wire();
  }).observe(document.body, { childList: true, subtree: true });
})();
