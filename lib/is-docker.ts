// from https://github.com/sindresorhus/is-docker/tree/main MIT Licensed
// inlined to avoid import problems in cypress

import fs from 'node:fs'

let isDockerCached: boolean | undefined

function hasDockerEnv () {
  try {
    fs.statSync('/.dockerenv')
    return true
  } catch {
    return false
  }
}

function hasDockerCGroup () {
  try {
    return fs.readFileSync('/proc/self/cgroup', 'utf8').includes('docker')
  } catch {
    return false
  }
}

function hasDockerMountInfo () {
  try {
    return fs.readFileSync('/proc/self/mountinfo', 'utf8').includes('/docker/containers/')
  } catch {
    return false
  }
}

/** @returns Whether the current process appears to be running inside Docker. */
export default function isDocker () {
  isDockerCached ??= hasDockerEnv() || hasDockerCGroup() || hasDockerMountInfo()
  return isDockerCached
}
