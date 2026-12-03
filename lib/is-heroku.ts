// from https://github.com/sindresorhus/is-heroku/tree/main MIT Licensed
// inlined to avoid import problems in cypress

/** @returns Whether the current process environment indicates Heroku. */
export default () => 'HEROKU' in process.env || ('DYNO' in process.env && process.env.HOME === '/app')
