interface NavigatorWithClientHints extends Navigator {
  userAgentData?: { platform: string }
}

export function runsOnWindows(): boolean {
  const { userAgentData, platform } = navigator as NavigatorWithClientHints
  return /win/i.test(userAgentData?.platform ?? platform)
}
