// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: x0 => new Int16Array(x0),
      AC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      AD: x0 => x0.screen,
      AE: (o, p) => p in o,
      AF: x0 => x0.key,
      AG: x0 => x0.first(),
      AH: x0 => x0.minWidth,
      AI: a => a.pop(),
      AJ: x0 => x0.response,
      AK: x0 => x0.kind,
      AL: (x0,x1) => { x0.onmessage = x1 },
      AM: x0 => globalThis.RTCRtpReceiver.getCapabilities(x0),
      AN: () => new MediaStream(),
      AO: (x0,x1) => { x0.scrollLeft = x1 },
      AP: x0 => x0.height,
      AQ: x0 => x0.loader,
      B: s => printToConsole(s),
      BB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      BC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      BD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      BE: (x0,x1) => { x0.textContent = x1 },
      BF: x0 => x0.identifier,
      BG: x0 => x0.next(),
      BH: (x0,x1) => x0.removeProperty(x1),
      BI: x0 => new WeakRef(x0),
      BJ: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      BK: x0 => x0.id,
      BL: x0 => x0.arrayBuffer(),
      BM: x0 => x0.headerExtensions,
      BN: (x0,x1) => x0.addTrack(x1),
      BO: (x0,x1) => { x0.spellcheck = x1 },
      BP: x0 => x0.width,
      BQ: () => globalThis._flutter,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: x0 => new Uint16Array(x0),
      CC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      CD: x0 => x0.tabIndex,
      CE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CF: x0 => x0.touches,
      CG: x0 => x0.current(),
      CH: (x0,x1) => x0.add(x1),
      CI: x0 => x0.deref(),
      CJ: (x0,x1) => { x0.responseType = x1 },
      CK: x0 => x0.getAudioTracks(),
      CL: (x0,x1) => { x0.onopen = x1 },
      CM: x0 => x0.codecs,
      CN: (x0,x1) => x0.append(x1),
      CO: (x0,x1) => { x0.disabled = x1 },
      CP: (x0,x1) => { x0.src = x1 },
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: x0 => new Int32Array(x0),
      DC: (x0,x1) => x0.querySelector(x1),
      DD: (x0,x1) => x0.contains(x1),
      DE: x0 => x0.matches,
      DF: x0 => x0.pressure,
      DG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      DH: x0 => x0.data,
      DI: () => globalThis.WeakRef,
      DJ: () => new XMLHttpRequest(),
      DK: (x0,x1) => x0.getUserMedia(x1),
      DL: (x0,x1) => { x0.onclose = x1 },
      DM: x0 => x0.getSettings(),
      DN: (x0,x1) => { x0.top = x1 },
      DO: (x0,x1) => x0.getItem(x1),
      DP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      EC: (x0,x1) => x0.item(x1),
      ED: x0 => x0.activeElement,
      EE: (x0,x1) => x0.matchMedia(x1),
      EF: x0 => x0.tiltY,
      EG: x0 => x0.v8BreakIterator,
      EH: (x0,x1) => x0.removeAttribute(x1),
      EI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      EJ: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      EK: (x0,x1) => ({video: x0,audio: x1}),
      EL: (x0,x1) => { x0.maxPacketLifeTime = x1 },
      EM: x0 => x0.groupId,
      EN: (x0,x1) => { x0.left = x1 },
      EO: x0 => x0.localStorage,
      EP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      F: () => new Error().stack,
      FB: x0 => new Uint32Array(x0),
      FC: x0 => x0.length,
      FD: x0 => x0.parentNode,
      FE: x0 => x0.matches,
      FF: x0 => x0.tiltX,
      FG: () => globalThis.Intl,
      FH: (x0,x1) => { x0.value = x1 },
      FI: (a, s, e) => a.slice(s, e),
      FJ: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      FK: x0 => x0.id,
      FL: (x0,x1) => { x0.maxRetransmits = x1 },
      FM: x0 => x0.deviceId,
      FN: (x0,x1) => { x0.position = x1 },
      FO: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      FP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      G: s => JSON.stringify(s),
      GB: x0 => new Float32Array(x0),
      GC: (x0,x1) => x0.querySelectorAll(x1),
      GD: x0 => x0.tagName,
      GE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      GF: x0 => x0.pointerType,
      GG: (x0,x1) => x0.segment(x1),
      GH: (x0,x1) => { x0.value = x1 },
      GI: x0 => x0.naturalHeight,
      GJ: x0 => x0.pop(),
      GK: x0 => x0.mediaDevices,
      GL: (x0,x1) => { x0.binaryType = x1 },
      GM: x0 => x0.resizeMode,
      GN: (x0,x1) => { x0.opacity = x1 },
      GO: x0 => x0.history,
      GP: (x0,x1) => { x0.onerror = x1 },
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      HC: (x0,x1) => x0.getAttribute(x1),
      HD: x0 => x0.target,
      HE: f => f.dartFunction,
      HF: x0 => x0.pointerId,
      HG: x0 => x0.index,
      HH: x0 => x0.value,
      HI: x0 => x0.naturalWidth,
      HJ: () => new AbortController(),
      HK: x0 => x0.navigator,
      HL: x0 => x0.label,
      HM: x0 => x0.facingMode,
      HN: (x0,x1) => { x0.pointerEvents = x1 },
      HO: x0 => x0.href,
      HP: (x0,x1) => { x0.oncancel = x1 },
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Float64Array(x0),
      IC: x0 => x0.remove(),
      ID: x0 => x0.clientY,
      IE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IF: x0 => x0.getCoalescedEvents(),
      IG: x0 => x0.next(),
      IH: x0 => x0.selectionDirection,
      II: (x0,x1) => x0.createElement(x1),
      IJ: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      IK: () => globalThis.window,
      IL: x0 => x0.getStats(),
      IM: x0 => x0.frameRate,
      IN: x0 => x0.body,
      IO: x0 => x0.location,
      IP: (x0,x1) => { x0.onchange = x1 },
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (x0,x1) => x0.appendChild(x1),
      JD: x0 => x0.clientX,
      JE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      JF: s => s.trimLeft(),
      JG: x0 => x0.value,
      JH: x0 => x0.selectionStart,
      JI: (x0,x1) => { x0.pointerEvents = x1 },
      JJ: (x0,x1) => globalThis.fetch(x0,x1),
      JK: x0 => x0.userAgent,
      JL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      JM: x0 => x0.aspectRatio,
      JN: (x0,x1) => { x0.display = x1 },
      JO: (x0,x1) => x0.removeItem(x1),
      JP: x0 => x0.type,
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: x0 => new ArrayBuffer(x0),
      KC: (x0,x1) => x0.append(x1),
      KD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      KE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      KF: (x0,x1) => x0[x1],
      KG: x0 => x0.done,
      KH: x0 => x0.selectionEnd,
      KI: (x0,x1) => { x0.height = x1 },
      KJ: (x0,x1) => x0.get(x1),
      KK: (x0,x1) => x0.getDisplayMedia(x1),
      KL: x0 => x0.close(),
      KM: x0 => x0.height,
      KN: (x0,x1) => x0.createElement(x1),
      KO: (x0,x1,x2) => x0.setItem(x1,x2),
      KP: x0 => x0.lastModified,
      L: o => o === undefined,
      LB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      LC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      LD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      LE: (o, i) => o[i],
      LF: x0 => x0.index,
      LG: (o, m, a) => o[m].apply(o, a),
      LH: x0 => x0.value,
      LI: (x0,x1) => { x0.width = x1 },
      LJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      LK: x0 => x0.appVersion,
      LL: (x0,x1) => x0.removeTrack(x1),
      LM: x0 => x0.width,
      LN: (x0,x1) => { x0.autoplay = x1 },
      LO: x0 => new BroadcastChannel(x0),
      LP: x0 => x0.name,
      M: o => String(o),
      MB: (x0,x1,x2) => new DataView(x0,x1,x2),
      MC: x0 => x0.style,
      MD: (x0,x1) => x0.closest(x1),
      ME: o => o.length,
      MF: s => s.toUpperCase(),
      MG: x0 => x0.iterator,
      MH: x0 => x0.selectionDirection,
      MI: x0 => x0.style,
      MJ: (x0,x1) => x0.forEach(x1),
      MK: x0 => x0.vendor,
      ML: x0 => x0.track,
      MM: x0 => x0.channelCount,
      MN: (x0,x1) => { x0.muted = x1 },
      MO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MP: (x0,x1) => x0.item(x1),
      N: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      NB: (o, p) => o[p],
      NC: x0 => x0.debugShowSemanticsNodes,
      ND: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      NE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      NF: x0 => x0.flags,
      NG: () => globalThis.Symbol,
      NH: x0 => x0.selectionStart,
      NI: (x0,x1) => { x0.src = x1 },
      NJ: x0 => x0.name,
      NK: x0 => x0.connectionState,
      NL: x0 => new RTCPeerConnection(x0),
      NM: x0 => x0.latency,
      NN: (x0,x1) => { x0.id = x1 },
      NO: x0 => x0.close(),
      NP: x0 => x0.length,
      O: (x0,x1) => x0.didCreateEngineInitializer(x1),
      OB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      OC: o => o,
      OD: (handle) => clearTimeout(handle),
      OE: x0 => x0.language,
      OF: (a, s) => a.join(s),
      OG: (x0,x1) => new Intl.Segmenter(x0,x1),
      OH: x0 => x0.selectionEnd,
      OI: () => globalThis.document,
      OJ: x0 => x0.statusText,
      OK: x0 => x0.iceConnectionState,
      OL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      OM: x0 => x0.noiseSuppression,
      ON: (x0,x1) => { x0.srcObject = x1 },
      OO: (x0,x1) => x0.postMessage(x1),
      OP: x0 => x0.files,
      P: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      PC: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      PD: x0 => x0.maxTouchPoints,
      PE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      PF: (x0,x1) => x0.error(x1),
      PG: x0 => x0.Segmenter,
      PH: (x0,x1) => { x0.name = x1 },
      PI: x0 => x0.src,
      PJ: x0 => x0.url,
      PK: x0 => new WebSocket(x0),
      PL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PM: x0 => x0.autoGainControl,
      PN: (x0,x1) => x0.appendChild(x1),
      PO: (x0,x1) => { x0.onmessage = x1 },
      PP: x0 => x0.target,
      Q: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      QB: o => o.byteOffset,
      QC: (x0,x1) => x0.warn(x1),
      QD: x0 => x0.platform,
      QE: () => globalThis.window.FinalizationRegistry,
      QF: () => globalThis.console,
      QG: x0 => x0.buffer,
      QH: (x0,x1) => { x0.placeholder = x1 },
      QI: x0 => x0.close(),
      QJ: x0 => x0.status,
      QK: (x0,x1,x2) => ({candidate: x0,sdpMid: x1,sdpMLineIndex: x2}),
      QL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QM: x0 => x0.echoCancellation,
      QN: x0 => x0.document,
      QO: (x0,x1) => x0.cancelVideoFrameCallback(x1),
      QP: (x0,x1) => x0.replaceChildren(x1),
      R: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      RB: o => o.buffer,
      RC: x0 => x0.console,
      RD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      RE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RF: s => s.trimRight(),
      RG: x0 => x0.wasmMemory,
      RH: (x0,x1) => { x0.autocomplete = x1 },
      RI: (o, p, v) => o[p] = v,
      RJ: x0 => x0.getReader(),
      RK: (x0,x1) => x0.addIceCandidate(x1),
      RL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RM: x0 => x0.sampleSize,
      RN: (x0,x1,x2) => x0.setAttribute(x1,x2),
      RO: (x0,x1) => x0.cancelAnimationFrame(x1),
      RP: (x0,x1) => { x0.accept = x1 },
      S: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      SB: Function.prototype.call.bind(DataView.prototype.getUint8),
      SC: () => globalThis.window,
      SD: Date.now,
      SE: x0 => new window.FinalizationRegistry(x0),
      SF: x0 => x0.blur(),
      SG: () => globalThis.window._flutter_skwasmInstance,
      SH: (x0,x1) => { x0.type = x1 },
      SI: x0 => x0.height,
      SJ: x0 => x0.read(),
      SK: x0 => x0.type,
      SL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SM: x0 => x0.sampleRate,
      SN: x0 => x0.message,
      SO: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      SP: (x0,x1) => { x0.multiple = x1 },
      T: x0 => new Promise(x0),
      TB: (b, o) => new DataView(b, o),
      TC: (o, c) => o instanceof c,
      TD: (x0,x1) => x0.contains(x1),
      TE: (x0,x1) => x0.unregister(x1),
      TF: x0 => x0.button,
      TG: () => new TextDecoder(),
      TH: (x0,x1) => { x0.name = x1 },
      TI: x0 => x0.width,
      TJ: x0 => x0.value,
      TK: x0 => x0.sdp,
      TL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TM: (x0,x1) => { x0.enabled = x1 },
      TN: x0 => x0.code,
      TO: (x0,x1) => x0.getContext(x1),
      TP: (x0,x1) => { x0.type = x1 },
      U: (x0,x1,x2) => x0.call(x1,x2),
      UB: (b, o, l) => new DataView(b, o, l),
      UC: (x0,x1) => x0.exec(x1),
      UD: (decoder, codeUnits) => decoder.decode(codeUnits),
      UE: x0 => x0.preventDefault(),
      UF: (x0,x1) => x0.prepend(x1),
      UG: (map, o, v) => map.set(o, v),
      UH: (x0,x1) => { x0.placeholder = x1 },
      UI: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      UJ: x0 => x0.done,
      UK: x0 => x0.remoteDescription,
      UL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UM: (x0,x1) => x0.replaceTrack(x1),
      UN: x0 => x0.error,
      UO: (x0,x1) => { x0.height = x1 },
      UP: (x0,x1) => x0.removeChild(x1),
      V: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      VB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      VC: x0 => x0.length,
      VD: () => new TextDecoder("utf-8", {fatal: true}),
      VE: x0 => x0.parent,
      VF: x0 => x0.parentElement,
      VG: (map, o) => map.get(o),
      VH: (x0,x1) => { x0.scrollTop = x1 },
      VI: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      VJ: x0 => x0.cancel(),
      VK: (x0,x1) => ({type: x0,sdp: x1}),
      VL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VM: () => new FileReader(),
      VN: (x0,x1) => { x0.controls = x1 },
      VO: (x0,x1) => { x0.width = x1 },
      VP: x0 => x0.firstChild,
      W: x0 => new Array(x0),
      WB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      WC: (x0,x1) => { x0.lastIndex = x1 },
      WD: () => new TextDecoder("utf-8", {fatal: false}),
      WE: x0 => x0.timeStamp,
      WF: x0 => x0.innerHeight,
      WG: () => new WeakMap(),
      WH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      WI: (x0,x1) => x0.createImageBitmap(x1),
      WJ: x0 => x0.body,
      WK: (x0,x1) => x0.setRemoteDescription(x1),
      WL: x0 => x0.streams,
      WM: (x0,x1) => x0.readAsArrayBuffer(x1),
      WN: (x0,x1) => x0.removeAttribute(x1),
      WO: (x0,x1) => x0.transferFromImageBitmap(x1),
      WP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      X: o => [o],
      XB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      XC: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      XD: (a, i, v) => a[i] = v,
      XE: (x0,x1) => x0.hasAttribute(x1),
      XF: x0 => x0.innerWidth,
      XG: x0 => x0.debugSkipFontRetryDelay,
      XH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      XI: x0 => new Blob(x0),
      XJ: x0 => x0.headers,
      XK: x0 => x0.getSelectedCandidatePair(),
      XL: x0 => x0.transceiver,
      XM: x0 => x0.result,
      XN: x0 => x0.load(),
      XO: x0 => x0.rasterEndMilliseconds,
      XP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      Y: (o0, o1) => [o0, o1],
      YB: (t, s) => t.set(s),
      YC: o => o instanceof RegExp,
      YD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      YE: x0 => x0.type,
      YF: x0 => x0.height,
      YG: x0 => x0.status,
      YH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      YI: x0 => x0.close(),
      YJ: x0 => x0.signal,
      YK: x0 => x0.remote,
      YL: x0 => x0.receiver,
      YM: () => new XMLHttpRequest(),
      YN: x0 => x0.remove(),
      YO: x0 => x0.rasterStartMilliseconds,
      YP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      Z: (o0, o1, o2) => [o0, o1, o2],
      ZB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      ZC: (string, times) => string.repeat(times),
      ZD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZE: (x0,x1) => x0.getModifierState(x1),
      ZF: x0 => x0.width,
      ZG: (x0,x1,x2) => x0.set(x1,x2),
      ZH: x0 => x0.keyCode,
      ZI: x0 => x0.naturalHeight,
      ZJ: x0 => x0.abort(),
      ZK: x0 => x0.local,
      ZL: x0 => x0.track,
      ZM: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      ZN: x0 => x0.hasChildNodes(),
      ZO: x0 => x0.imageBitmaps,
      ZP: x0 => x0.parentNode,
      a: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      aB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      aC: x0 => x0.dotAll,
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: x0 => x0.buttons,
      aF: x0 => x0.clientHeight,
      aG: x0 => x0.arrayBuffer(),
      aH: (x0,x1) => x0.scrollIntoView(x1),
      aI: x0 => x0.naturalWidth,
      aJ: () => new Array(),
      aK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aL: (x0,x1) => { x0.onicegatheringstatechange = x1 },
      aM: x0 => x0.send(),
      aN: (x0,x1) => x0.getRandomValues(x1),
      aO: x0 => x0.canvasKitMaximumSurfaces,
      aP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      b: (x0,x1,x2) => { x0[x1] = x2 },
      bB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      bC: x0 => x0.unicode,
      bD: (s) => +s,
      bE: x0 => x0.ctrlKey,
      bF: x0 => x0.clientWidth,
      bG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      bH: x0 => x0.multiViewEnabled,
      bI: (x0,x1) => { x0.src = x1 },
      bJ: (x0,x1) => new WebSocket(x0,x1),
      bK: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      bL: x0 => x0.iceGatheringState,
      bM: x0 => x0.type,
      bN: () => globalThis.crypto,
      bO: x0 => x0.nextSibling,
      bP: (x0,x1) => { x0.draggable = x1 },
      c: o => o,
      cB: Function.prototype.call.bind(DataView.prototype.getUint32),
      cC: x0 => x0.ignoreCase,
      cD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      cE: x0 => x0.getBoundingClientRect(),
      cF: x0 => x0.isConnected,
      cG: (x0,x1) => x0.fetch(x1),
      cH: (x0,x1) => x0.replaceWith(x1),
      cI: x0 => x0.displayHeight,
      cJ: x0 => x0.reason,
      cK: (o, a) => o === a,
      cL: x0 => x0.usernameFragment,
      cM: x0 => x0.response,
      cN: l => new DataView(new ArrayBuffer(l)),
      cO: (x0,x1) => x0.debug(x1),
      cP: x0 => x0.maxTouchPoints,
      d: (o, p) => o[p],
      dB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      dC: x0 => x0.multiline,
      dD: s => s.trim(),
      dE: x0 => x0.y,
      dF: x0 => x0.head,
      dG: x0 => x0.fontFallbackBaseUrl,
      dH: (x0,x1) => { x0.className = x1 },
      dI: x0 => x0.displayWidth,
      dJ: x0 => x0.code,
      dK: x0 => x0.getSenders(),
      dL: x0 => x0.sdpMLineIndex,
      dM: (x0,x1) => { x0.responseType = x1 },
      dN: x0 => x0.play(),
      dO: x0 => x0.hostElement,
      dP: x0 => x0.hardwareConcurrency,
      e: () => globalThis,
      eB: Function.prototype.call.bind(DataView.prototype.getInt32),
      eC: (string, token) => string.split(token),
      eD: x0 => x0.classList,
      eE: x0 => x0.x,
      eF: (x0,x1) => { x0.content = x1 },
      eG: (handle) => clearInterval(handle),
      eH: (x0,x1) => { x0.tabIndex = x1 },
      eI: x0 => x0.duration,
      eJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      eK: x0 => x0.transport,
      eL: x0 => x0.sdpMid,
      eM: x0 => new Blob(x0),
      eN: x0 => x0.getStats(),
      eO: x0 => x0.location,
      eP: x0 => x0.vendorSub,
      f: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      fC: o => o instanceof Array,
      fD: x0 => x0.relatedTarget,
      fE: x0 => x0.top,
      fF: (x0,x1) => { x0.name = x1 },
      fG: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      fH: (x0,x1) => { x0.action = x1 },
      fI: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      fJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      fK: x0 => x0.iceTransport,
      fL: x0 => x0.candidate,
      fM: x0 => x0.size,
      fN: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      fO: (x0,x1) => x0.getModifierState(x1),
      fP: x0 => x0.productSub,
      g: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gB: o => o instanceof Uint16Array,
      gC: (a, i) => a[i],
      gD: x0 => x0.hasFocus(),
      gE: x0 => x0.left,
      gF: (x0,x1) => x0.removeChild(x1),
      gG: () => Date.now(),
      gH: (x0,x1) => { x0.method = x1 },
      gI: (x0,x1) => x0.decode(x1),
      gJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gK: x0 => x0.transport,
      gL: x0 => x0.candidate,
      gM: x0 => globalThis.fetch(x0),
      gN: x0 => x0.id,
      gO: x0 => x0.metaKey,
      gP: x0 => x0.product,
      h: (x0,x1) => ({addView: x0,removeView: x1}),
      hB: Function.prototype.call.bind(DataView.prototype.getUint16),
      hC: a => a.length,
      hD: x0 => x0.shiftKey,
      hE: x0 => x0.scrollTop,
      hF: x0 => x0.firstChild,
      hG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      hH: (x0,x1) => { x0.noValidate = x1 },
      hI: x0 => x0.image,
      hJ: (o, t) => typeof o === t,
      hK: x0 => x0.sctp,
      hL: x0 => x0.channel,
      hM: x0 => x0.arrayBuffer(),
      hN: x0 => x0.localDescription,
      hO: x0 => x0.altKey,
      hP: x0 => x0.platform,
      i: (l, r) => l === r,
      iB: o => o instanceof Int16Array,
      iC: (x0,x1) => x0.test(x1),
      iD: x0 => x0.body,
      iE: x0 => x0.offsetTop,
      iF: x0 => x0.viewConstraints,
      iG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      iH: x0 => x0.click(),
      iI: x0 => x0.close(),
      iJ: x0 => x0.data,
      iK: x0 => x0.signalingState,
      iL: x0 => x0.input,
      iM: (x0,x1) => { x0.height = x1 },
      iN: x0 => x0.isSecureContext,
      iO: x0 => x0.ctrlKey,
      iP: x0 => x0.languages,
      j: x0 => x0.random(),
      jB: Function.prototype.call.bind(DataView.prototype.getInt16),
      jC: x0 => x0.userAgent,
      jD: x0 => x0.visibilityState,
      jE: x0 => x0.scrollLeft,
      jF: x0 => x0.hostElement,
      jG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      jH: (x0,x1) => x0.getElementsByClassName(x1),
      jI: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      jJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jK: (x0,x1) => ({type: x0,sdp: x1}),
      jL: (x0,x1) => x0.createOffer(x1),
      jM: (x0,x1) => { x0.width = x1 },
      jN: x0 => ({type: x0}),
      jO: x0 => x0.isComposing,
      jP: x0 => x0.language,
      k: o => o,
      kB: o => o instanceof Uint8ClampedArray,
      kC: x0 => x0.navigator,
      kD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      kE: x0 => x0.offsetLeft,
      kF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kG: x0 => x0.history,
      kH: (x0,x1) => x0.dispatchEvent(x1),
      kI: x0 => new window.ImageDecoder(x0),
      kJ: (x0,x1,x2) => x0.close(x1,x2),
      kK: (x0,x1) => x0.setLocalDescription(x1),
      kL: x0 => x0.restartIce(),
      kM: (x0,x1) => { x0.objectFit = x1 },
      kN: (x0,x1) => new Blob(x0,x1),
      kO: x0 => x0.code,
      kP: x0 => x0.deviceMemory,
      l: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      lB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      lC: Function.prototype.call.bind(String.prototype.toLowerCase),
      lD: x0 => x0.disconnect(),
      lE: x0 => x0.offsetParent,
      lF: x0 => ({runApp: x0}),
      lG: x0 => x0.search,
      lH: (x0,x1) => x0.createEvent(x1),
      lI: x0 => x0.name,
      lJ: (x0,x1) => x0.close(x1),
      lK: (x0,x1) => x0.createAnswer(x1),
      lL: (x0,x1,x2) => x0.addTransceiver(x1,x2),
      lM: x0 => x0.style,
      lN: x0 => globalThis.URL.createObjectURL(x0),
      lO: x0 => x0.repeat,
      lP: x0 => x0.appName,
      m: () => globalThis.Math,
      mB: Function.prototype.call.bind(DataView.prototype.setInt32),
      mC: Object.is,
      mD: x0 => new Intl.Locale(x0),
      mE: x0 => x0.offsetY,
      mF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      mG: x0 => x0.location,
      mH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      mI: x0 => x0.repetitionCount,
      mJ: x0 => x0.close(),
      mK: x0 => x0.type,
      mL: x0 => x0.getStats(),
      mM: (x0,x1) => x0.getElementById(x1),
      mN: x0 => x0.click(),
      mO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mP: x0 => x0.appCodeName,
      n: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      nB: Function.prototype.call.bind(DataView.prototype.setUint32),
      nC: x0 => x0.vendor,
      nD: x0 => x0.region,
      nE: x0 => x0.offsetX,
      nF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      nG: x0 => x0.pathname,
      nH: x0 => x0.readText(),
      nI: x0 => x0.frameCount,
      nJ: (x0,x1) => x0.send(x1),
      nK: x0 => x0.sdp,
      nL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      nM: () => globalThis.document,
      nN: x0 => globalThis.URL.revokeObjectURL(x0),
      nO: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      nP: x0 => x0.onLine,
      o: b => !!b,
      oB: Function.prototype.call.bind(DataView.prototype.setInt16),
      oC: (x0,x1) => x0.createTextNode(x1),
      oD: x0 => x0.script,
      oE: (o, p, r) => o.replace(p, () => r),
      oF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      oG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      oH: x0 => x0.clipboard,
      oI: x0 => x0.selectedTrack,
      oJ: x0 => x0.readyState,
      oK: (x0,x1) => x0.send(x1),
      oL: x0 => x0.sender,
      oM: (x0,x1) => { x0.transform = x1 },
      oN: (x0,x1) => { x0.download = x1 },
      oO: (x0,x1) => x0.key(x1),
      oP: x0 => x0.extraAssets,
      p: () => globalThis.document,
      pB: Function.prototype.call.bind(DataView.prototype.setUint16),
      pC: (x0,x1) => { x0.id = x1 },
      pD: x0 => x0.language,
      pE: (o, p, r) => o.replaceAll(p, () => r),
      pF: () => typeof dartUseDateNowForTicks !== "undefined",
      pG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      pH: (x0,x1) => x0.writeText(x1),
      pI: x0 => x0.completed,
      pJ: (x0,x1) => { x0.binaryType = x1 },
      pK: (x0,x1) => x0.setConfiguration(x1),
      pL: x0 => x0.getParameters(),
      pM: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      pN: (x0,x1) => { x0.href = x1 },
      pO: x0 => x0.length,
      pP: x0 => x0.fontManifest,
      q: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qB: Function.prototype.call.bind(DataView.prototype.setUint8),
      qC: (x0,x1) => { x0.nonce = x1 },
      qD: x0 => x0.languages,
      qE: x0 => x0.deltaMode,
      qF: () => Date.now(),
      qG: o => Object.keys(o),
      qH: x0 => x0.unlock(),
      qI: x0 => x0.ready,
      qJ: (a, l) => a.length = l,
      qK: x0 => x0.bufferedAmountLowThreshold,
      qL: (x0,x1) => x0.setParameters(x1),
      qM: (x0,x1) => x0.requestVideoFrameCallback(x1),
      qN: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      qO: (x0,x1) => x0.querySelector(x1),
      qP: x0 => x0.assetManifest,
      r: (x0,x1) => x0.focus(x1),
      rB: Function.prototype.call.bind(DataView.prototype.setInt8),
      rC: x0 => x0.nonce,
      rD: (x0,x1) => x0.observe(x1),
      rE: x0 => x0.deltaY,
      rF: () => 1000 * performance.now(),
      rG: x0 => x0.state,
      rH: (x0,x1) => x0.lock(x1),
      rI: x0 => x0.tracks,
      rJ: x0 => x0.stop(),
      rK: x0 => x0.bufferedAmount,
      rL: (x0,x1) => { x0.encodings = x1 },
      rM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rN: (x0,x1,x2) => x0.insertBefore(x1,x2),
      rO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rP: x0 => x0.buildConfig,
      s: () => ({}),
      sB: Function.prototype.call.bind(DataView.prototype.getInt8),
      sC: () => globalThis.window.flutterConfiguration,
      sD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      sE: x0 => x0.deltaX,
      sF: (x0,x1) => x0.requestAnimationFrame(x1),
      sG: x0 => x0.hash,
      sH: x0 => x0.orientation,
      sI: () => globalThis.window.ImageDecoder,
      sJ: x0 => x0.getVideoTracks(),
      sK: (x0,x1) => { x0.bufferedAmountLowThreshold = x1 },
      sL: x0 => x0.clockRate,
      sM: (x0,x1) => x0.requestAnimationFrame(x1),
      sN: x0 => x0.id,
      sO: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      sP: x0 => x0.length,
      t: (o, p, v) => o[p] = v,
      tB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      tC: (x0,x1) => x0.attachShadow(x1),
      tD: x0 => new ResizeObserver(x0),
      tE: x0 => x0.wheelDeltaY,
      tF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tG: x0 => x0.state,
      tH: (x0,x1) => x0.querySelector(x1),
      tI: x0 => x0.decode(),
      tJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tK: (x0,x1,x2,x3) => ({ordered: x0,protocol: x1,negotiated: x2,id: x3}),
      tL: x0 => x0.payloadType,
      tM: (x0,x1,x2,x3) => x0.call(x1,x2,x3),
      tN: x0 => x0.offsetHeight,
      tO: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      tP: x0 => x0.getReader(),
      u: () => [],
      uB: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      uC: (x0,x1) => x0.createElement(x1),
      uD: (x0,x1) => x0.getPropertyValue(x1),
      uE: x0 => x0.wheelDeltaX,
      uF: x0 => x0.now(),
      uG: (x0,x1) => x0.go(x1),
      uH: (x0,x1) => { x0.title = x1 },
      uI: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      uJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      uK: (x0,x1,x2) => x0.createDataChannel(x1,x2),
      uL: x0 => x0.active,
      uM: x0 => x0.videoHeight,
      uN: x0 => x0.offsetWidth,
      uO: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      uP: x0 => x0.value,
      v: (a, i) => a.push(i),
      vB: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      vC: x0 => x0.scale,
      vD: x0 => globalThis.parseFloat(x0),
      vE: x0 => x0.bottom,
      vF: x0 => x0.performance,
      vG: (x0,x1) => x0.querySelectorAll(x1),
      vH: (x0,x1) => x0.vibrate(x1),
      vI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vL: x0 => x0.headerExtensions,
      vM: x0 => x0.videoWidth,
      vN: x0 => x0.stopPropagation(),
      vO: x0 => x0.height,
      vP: x0 => x0.done,
      w: x0 => new Int8Array(x0),
      wB: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      wC: x0 => x0.visualViewport,
      wD: (x0,x1) => x0.getComputedStyle(x1),
      wE: x0 => x0.right,
      wF: x0 => new Uint8Array(x0),
      wG: (d, digits) => d.toFixed(digits),
      wH: x0 => x0.content,
      wI: (x0,x1,x2) => x0.addEventListener(x1,x2),
      wJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wL: x0 => x0.reducedSize,
      wM: x0 => x0.currentTime,
      wN: x0 => x0.disabled,
      wO: x0 => x0.width,
      wP: x0 => x0.read(),
      x: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      xB: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      xC: x0 => x0.devicePixelRatio,
      xD: x0 => x0.documentElement,
      xE: x0 => x0.clientY,
      xF: (x0,x1,x2) => x0.slice(x1,x2),
      xG: x0 => x0.maxHeight,
      xH: x0 => x0.document,
      xI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xJ: x0 => x0.muted,
      xK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xL: x0 => x0.cname,
      xM: x0 => x0.readyState,
      xN: (x0,x1) => { x0.min = x1 },
      xO: (x0,x1) => x0.getContext(x1),
      xP: x0 => x0.body,
      y: x0 => new Uint8Array(x0),
      yB: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      yC: x0 => x0.height,
      yD: x0 => x0.computedStyleMap(),
      yE: x0 => x0.clientX,
      yF: (x0,x1) => x0.decode(x1),
      yG: x0 => x0.maxWidth,
      yH: (a, i) => a.splice(i, 1),
      yI: x0 => x0.send(),
      yJ: x0 => x0.enabled,
      yK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      yL: x0 => x0.rtcp,
      yM: (x0,x1) => { x0.visibility = x1 },
      yN: (x0,x1) => { x0.max = x1 },
      yO: (x0,x1) => { x0.height = x1 },
      yP: (x0,x1) => new OffscreenCanvas(x0,x1),
      z: x0 => new Uint8ClampedArray(x0),
      zB: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      zC: x0 => x0.width,
      zD: (x0,x1) => x0.get(x1),
      zE: x0 => x0.changedTouches,
      zF: (x0,x1) => x0.adoptText(x1),
      zG: x0 => x0.minHeight,
      zH: (a, l) => a.length = l,
      zI: x0 => x0.status,
      zJ: x0 => x0.label,
      zK: (x0,x1) => { x0.onbufferedamountlow = x1 },
      zL: (x0,x1) => x0.setCodecPreferences(x1),
      zM: x0 => x0.visibility,
      zN: (x0,x1) => { x0.disabled = x1 },
      zO: (x0,x1) => { x0.width = x1 },
      zP: x0 => x0.assetBase,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
