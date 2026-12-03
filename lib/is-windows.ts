// from https://github.com/jonschlinkert/is-windows MIT Licensed
// inlined to avoid import problems in cypress

/** @returns Whether the current process reports Windows or a compatible shell. */
export default function isWindows () {
  return process && (process.platform === 'win32' || /^(msys|cygwin)$/.test(process.env.OSTYPE ?? ''))
}
