// 範本資料：全部為公開通用維運實務與通用指令語法，佔位符以 <placeholder> 表示。
export type Lang = 'en' | 'zh-TW';
export type SectionId = 'preflight' | 'execute' | 'verify' | 'rollback';
export type VendorId = 'cisco' | 'fortigate' | 'paloalto' | 'windows' | 'vmware';
export interface LText { en: string; zh: string }
export interface TemplateItem { id: string; text: LText; commands?: string[] }
export type SectionMap = Record<SectionId, TemplateItem[]>;
export interface Vendor { id: VendorId; name: LText; sections: SectionMap }

export const SECTION_IDS: SectionId[] = ['preflight', 'execute', 'verify', 'rollback'];

export const COMMON: SectionMap = {
 "preflight": [
  {
   "id": "pf1",
   "text": {
    "en": "Change ticket approved by CAB / change owner; maintenance window and affected scope confirmed with stakeholders.",
    "zh": "變更單已通過 CAB／變更負責人核准，並與相關單位確認維護視窗與影響範圍。"
   }
  },
  {
   "id": "pf2",
   "text": {
    "en": "Notification sent to users / service owners with start time, expected impact and rollback cut-off.",
    "zh": "已通知使用者／服務負責人，內容包含開始時間、預期影響與 Rollback 截止時間。"
   }
  },
  {
   "id": "pf3",
   "text": {
    "en": "Baseline captured before the change: monitoring status, service health, interface / session counters, screenshots.",
    "zh": "變更前已擷取基準資料：監控狀態、服務健康度、介面／連線計數與截圖。"
   }
  },
  {
   "id": "pf4",
   "text": {
    "en": "Out-of-band / console access verified (serial console, iLO/iDRAC, hypervisor console) in case management access is lost.",
    "zh": "已驗證帶外／主控台存取（序列埠主控台、iLO/iDRAC、虛擬化平台主控台），避免管理連線中斷時無法操作。"
   }
  },
  {
   "id": "pf5",
   "text": {
    "en": "All backups copied off the device to a secure repository and restore procedure confirmed readable.",
    "zh": "所有備份已複製到設備以外的安全儲存位置，並確認還原程序可讀取。"
   }
  },
  {
   "id": "pf6",
   "text": {
    "en": "Rollback owner, rollback decision maker and escalation contacts confirmed for the window.",
    "zh": "已確認本次視窗的回退負責人、回退決策者與升級通報聯絡人。"
   }
  }
 ],
 "execute": [
  {
   "id": "ex1",
   "text": {
    "en": "Go decision recorded at window start; change ticket moved to \"In progress\".",
    "zh": "視窗開始時已記錄 Go 決策，變更單狀態改為「進行中」。"
   }
  },
  {
   "id": "ex2",
   "text": {
    "en": "Only one change step at a time; record start/finish time and output of each step in the ticket.",
    "zh": "一次只執行一個變更步驟，並在變更單記錄每一步的開始／結束時間與輸出。"
   }
  },
  {
   "id": "ex3",
   "text": {
    "en": "Stop and evaluate at the rollback decision cut-off: Go (continue) or No-Go (start rollback).",
    "zh": "在 Rollback 決策截止時間點停下評估：Go（繼續）或 No-Go（開始回退）。"
   }
  }
 ],
 "verify": [
  {
   "id": "pv1",
   "text": {
    "en": "Compare post-change state with the pre-change baseline (counters, logs, monitoring alerts).",
    "zh": "將變更後狀態與變更前基準比對（計數、日誌、監控告警）。"
   }
  },
  {
   "id": "pv2",
   "text": {
    "en": "Service owners confirm business services / applications work as expected.",
    "zh": "服務負責人確認業務服務／應用程式運作正常。"
   }
  },
  {
   "id": "pv3",
   "text": {
    "en": "Monitoring re-enabled and no new critical alarms for the agreed observation period.",
    "zh": "監控已重新啟用，且在約定觀察期間內沒有新的重大告警。"
   }
  },
  {
   "id": "pv4",
   "text": {
    "en": "Change ticket updated with results, final versions and closure / completion notice sent.",
    "zh": "變更單已更新結果與最終版本，並發送完成通知。"
   }
  }
 ],
 "rollback": [
  {
   "id": "rb1",
   "text": {
    "en": "TRIGGER: Critical service not restored by the rollback decision cut-off → No-Go, start rollback.",
    "zh": "觸發條件：關鍵服務在 Rollback 決策截止時間前仍未恢復 → No-Go，開始回退。"
   }
  },
  {
   "id": "rb2",
   "text": {
    "en": "TRIGGER: Verification fails on a must-pass item (routing, HA, authentication, application health) with no quick fix.",
    "zh": "觸發條件：必要驗證項目（路由、HA、驗證、應用健康度）失敗且無法快速修復。"
   }
  },
  {
   "id": "rb3",
   "text": {
    "en": "TRIGGER: Unexpected instability (crash loop, repeated failover, data / config corruption).",
    "zh": "觸發條件：出現非預期不穩定（反覆重啟、反覆切換、資料或設定損毀）。"
   }
  },
  {
   "id": "rb4",
   "text": {
    "en": "Record the rollback decision (who, time, reason) in the change ticket and notify stakeholders.",
    "zh": "在變更單記錄回退決策（決策者、時間、原因）並通知相關單位。"
   }
  },
  {
   "id": "rb5",
   "text": {
    "en": "After rollback, repeat the post-change verification against the pre-change baseline.",
    "zh": "回退完成後，依變更前基準重新執行變更後驗證。"
   }
  }
 ]
};

export const VENDORS: Vendor[] = [
 {
  "id": "cisco",
  "name": {
   "en": "Cisco IOS / IOS-XE / NX-OS",
   "zh": "Cisco IOS / IOS-XE / NX-OS"
  },
  "sections": {
   "preflight": [
    {
     "id": "pf1",
     "text": {
      "en": "Record current software version, boot image and uptime.",
      "zh": "記錄目前軟體版本、開機映像與開機時間。"
     },
     "commands": [
      "show version",
      "show inventory"
     ]
    },
    {
     "id": "pf2",
     "text": {
      "en": "Save and back up the running configuration to an external server.",
      "zh": "儲存執行中設定並備份到外部伺服器。"
     },
     "commands": [
      "copy running-config startup-config",
      "show running-config",
      "copy running-config tftp://<tftp-server>/<change-id>-running-config.txt"
     ]
    },
    {
     "id": "pf3",
     "text": {
      "en": "Record boot variables / boot statements and installed packages.",
      "zh": "記錄開機變數／boot 設定與已安裝套件。"
     },
     "commands": [
      "show boot",
      "show bootvar",
      "show install summary"
     ]
    },
    {
     "id": "pf4",
     "text": {
      "en": "Check module and redundancy / stack state (NX-OS: supervisor redundancy, vPC).",
      "zh": "檢查模組與備援／堆疊狀態（NX-OS：Supervisor 備援、vPC）。"
     },
     "commands": [
      "show module",
      "show redundancy",
      "show switch",
      "show vpc brief"
     ]
    },
    {
     "id": "pf5",
     "text": {
      "en": "Confirm free flash space for the new image and verify image integrity (MD5/SHA checksum).",
      "zh": "確認 flash 空間足以存放新映像，並驗證映像完整性（MD5/SHA 校驗碼）。"
     },
     "commands": [
      "dir flash:",
      "verify /md5 flash:<new-image>.bin"
     ]
    },
    {
     "id": "pf6",
     "text": {
      "en": "Capture routing / neighbor baseline for comparison after the upgrade.",
      "zh": "擷取路由／鄰居基準，供升級後比對。"
     },
     "commands": [
      "show ip interface brief",
      "show ip route summary",
      "show ip ospf neighbor",
      "show ip bgp summary"
     ]
    }
   ],
   "execute": [
    {
     "id": "ex1",
     "text": {
      "en": "Copy the new image to flash and verify the checksum again on the device.",
      "zh": "將新映像複製到 flash，並在設備上再次驗證校驗碼。"
     },
     "commands": [
      "copy tftp://<tftp-server>/<new-image>.bin flash:",
      "verify /md5 flash:<new-image>.bin"
     ]
    },
    {
     "id": "ex2",
     "text": {
      "en": "Decide the upgrade method: install mode vs bundle mode. Install mode (IOS-XE):",
      "zh": "決定升級方式：install 模式或 bundle 模式。install 模式（IOS-XE）："
     },
     "commands": [
      "install add file flash:<new-image>.bin activate commit"
     ]
    },
    {
     "id": "ex3",
     "text": {
      "en": "Bundle mode check: confirm the boot system statement points to the intended image before reload.",
      "zh": "bundle 模式檢查：重新載入前確認 boot system 指向預定映像。"
     },
     "commands": [
      "show boot",
      "configure terminal",
      "no boot system",
      "boot system flash:<new-image>.bin",
      "end",
      "copy running-config startup-config"
     ]
    },
    {
     "id": "ex4",
     "text": {
      "en": "NX-OS: run the upgrade impact check before installing.",
      "zh": "NX-OS：安裝前先執行升級影響檢查。"
     },
     "commands": [
      "show install all impact nxos bootflash:<nxos-image>.bin",
      "install all nxos bootflash:<nxos-image>.bin"
     ]
    },
    {
     "id": "ex5",
     "text": {
      "en": "Reload during the approved window and monitor the console output until the prompt returns.",
      "zh": "在核准的視窗內重新載入，並監看主控台輸出直到出現提示字元。"
     },
     "commands": [
      "reload"
     ]
    }
   ],
   "verify": [
    {
     "id": "pv1",
     "text": {
      "en": "Confirm the new version is running and the boot variable points to the new image.",
      "zh": "確認已執行新版本，且開機變數指向新映像。"
     },
     "commands": [
      "show version",
      "show boot"
     ]
    },
    {
     "id": "pv2",
     "text": {
      "en": "Confirm configuration is intact compared with the pre-change backup.",
      "zh": "比對變更前備份，確認設定完整。"
     },
     "commands": [
      "show running-config",
      "show startup-config"
     ]
    },
    {
     "id": "pv3",
     "text": {
      "en": "Confirm modules, redundancy / stack and vPC state are normal.",
      "zh": "確認模組、備援／堆疊與 vPC 狀態正常。"
     },
     "commands": [
      "show module",
      "show redundancy",
      "show vpc brief"
     ]
    },
    {
     "id": "pv4",
     "text": {
      "en": "Confirm interfaces, routing neighbors and traffic forwarding match the baseline.",
      "zh": "確認介面、路由鄰居與流量轉送與基準一致。"
     },
     "commands": [
      "show ip interface brief",
      "show ip ospf neighbor",
      "show ip bgp summary",
      "show logging"
     ]
    }
   ],
   "rollback": [
    {
     "id": "rb1",
     "text": {
      "en": "TRIGGER: Device does not boot the new image, or boot loop / crash after reload.",
      "zh": "觸發條件：設備無法以新映像開機，或重新載入後反覆重啟／當機。"
     }
    },
    {
     "id": "rb2",
     "text": {
      "en": "TRIGGER: Routing neighbors or critical traffic not restored by the rollback cut-off.",
      "zh": "觸發條件：路由鄰居或關鍵流量在 Rollback 截止時間前仍未恢復。"
     }
    },
    {
     "id": "rb3",
     "text": {
      "en": "Install mode rollback to the previous install point / version (IOS-XE):",
      "zh": "install 模式回退到先前的安裝點／版本（IOS-XE）："
     },
     "commands": [
      "show install rollback",
      "install rollback to committed",
      "install rollback to base"
     ]
    },
    {
     "id": "rb4",
     "text": {
      "en": "Bundle mode rollback: point the boot variable back to the previous image and reload.",
      "zh": "bundle 模式回退：將開機變數指回先前映像並重新載入。"
     },
     "commands": [
      "configure terminal",
      "no boot system",
      "boot system flash:<previous-image>.bin",
      "end",
      "copy running-config startup-config",
      "reload"
     ]
    },
    {
     "id": "rb5",
     "text": {
      "en": "Restore the backed-up boot variables and startup-config if they changed.",
      "zh": "若開機變數與 startup-config 有變動，還原先前備份。"
     },
     "commands": [
      "copy tftp://<tftp-server>/<change-id>-running-config.txt startup-config",
      "show boot"
     ]
    },
    {
     "id": "rb6",
     "text": {
      "en": "NX-OS rollback to the previous NX-OS image:",
      "zh": "NX-OS 回退到先前的 NX-OS 映像："
     },
     "commands": [
      "install all nxos bootflash:<previous-nxos-image>.bin"
     ]
    }
   ]
  }
 },
 {
  "id": "fortigate",
  "name": {
   "en": "Fortinet FortiGate (FortiOS)",
   "zh": "Fortinet FortiGate (FortiOS)"
  },
  "sections": {
   "preflight": [
    {
     "id": "pf1",
     "text": {
      "en": "Record firmware version, serial number, operation mode and HA role.",
      "zh": "記錄韌體版本、序號、運作模式與 HA 角色。"
     },
     "commands": [
      "get system status",
      "get system ha status"
     ]
    },
    {
     "id": "pf2",
     "text": {
      "en": "Back up the configuration (encrypted backup recommended) to a secure location.",
      "zh": "備份設定檔（建議加密備份）到安全位置。"
     },
     "commands": [
      "execute backup config ftp <change-id>-fgt.conf <ftp-server> <username> <password>",
      "execute backup config tftp <change-id>-fgt.conf <tftp-server>"
     ]
    },
    {
     "id": "pf3",
     "text": {
      "en": "Verify the supported upgrade path from the current build to the target build with the Fortinet Upgrade Path Tool.",
      "zh": "使用 Fortinet Upgrade Path Tool 確認從目前版本到目標版本的支援升級路徑。"
     }
    },
    {
     "id": "pf4",
     "text": {
      "en": "Download the target firmware for the exact model and verify the checksum; keep the current firmware image for rollback.",
      "zh": "下載對應型號的目標韌體並驗證校驗碼；保留目前版本韌體映像供回退使用。"
     }
    },
    {
     "id": "pf5",
     "text": {
      "en": "Check HA health: members in sync, heartbeat links up, and decide the secondary-first upgrade order.",
      "zh": "檢查 HA 健康度：成員同步、heartbeat 連線正常，並決定先升級 secondary 的順序。"
     },
     "commands": [
      "get system ha status",
      "diagnose sys ha status",
      "diagnose sys ha checksum cluster"
     ]
    },
    {
     "id": "pf6",
     "text": {
      "en": "Capture session, routing and VPN tunnel baseline.",
      "zh": "擷取連線、路由與 VPN 通道基準。"
     },
     "commands": [
      "get system performance status",
      "get router info routing-table all",
      "get vpn ipsec tunnel summary"
     ]
    }
   ],
   "execute": [
    {
     "id": "ex1",
     "text": {
      "en": "HA cluster: upgrade the secondary unit first (or follow the documented uninterruptible upgrade procedure).",
      "zh": "HA 叢集：先升級 secondary 設備（或依文件執行不中斷升級程序）。"
     }
    },
    {
     "id": "ex2",
     "text": {
      "en": "Upload firmware from the GUI (System > Firmware & Registration) or via CLI/TFTP as documented.",
      "zh": "依文件從 GUI（System > Firmware & Registration）或 CLI/TFTP 上傳韌體。"
     }
    },
    {
     "id": "ex3",
     "text": {
      "en": "After the secondary reboots on the new firmware, check HA sync before failing over.",
      "zh": "secondary 以新韌體重啟後，先檢查 HA 同步再進行切換。"
     },
     "commands": [
      "get system ha status",
      "diagnose sys ha checksum cluster"
     ]
    },
    {
     "id": "ex4",
     "text": {
      "en": "Fail over so the upgraded unit becomes primary, then upgrade the remaining unit(s).",
      "zh": "執行切換，讓已升級的設備成為 primary，再升級其餘設備。"
     },
     "commands": [
      "execute ha failover set <cluster-index>"
     ]
    }
   ],
   "verify": [
    {
     "id": "pv1",
     "text": {
      "en": "Confirm firmware version and HA role on every cluster member.",
      "zh": "確認每台叢集成員的韌體版本與 HA 角色。"
     },
     "commands": [
      "get system status",
      "get system ha status"
     ]
    },
    {
     "id": "pv2",
     "text": {
      "en": "Confirm configuration matches the backup (policies, routes, VPN, interfaces).",
      "zh": "確認設定與備份一致（政策、路由、VPN、介面）。"
     },
     "commands": [
      "show full-configuration system interface",
      "get router info routing-table all"
     ]
    },
    {
     "id": "pv3",
     "text": {
      "en": "Confirm VPN tunnels, security profiles and traffic flow as before.",
      "zh": "確認 VPN 通道、安全設定檔與流量與先前相同。"
     },
     "commands": [
      "get vpn ipsec tunnel summary",
      "diagnose sys session stat"
     ]
    },
    {
     "id": "pv4",
     "text": {
      "en": "Review logs for errors since the upgrade.",
      "zh": "檢查升級後的日誌是否有錯誤。"
     },
     "commands": [
      "execute log display"
     ]
    }
   ],
   "rollback": [
    {
     "id": "rb1",
     "text": {
      "en": "TRIGGER: HA cluster not in sync or repeated failover after upgrade.",
      "zh": "觸發條件：升級後 HA 叢集未同步或反覆切換。"
     }
    },
    {
     "id": "rb2",
     "text": {
      "en": "TRIGGER: Critical policies, VPN tunnels or routing not working by the rollback cut-off.",
      "zh": "觸發條件：關鍵政策、VPN 通道或路由在 Rollback 截止時間前仍無法運作。"
     }
    },
    {
     "id": "rb3",
     "text": {
      "en": "Downgrade by installing the previous firmware image (keep the matching configuration backup).",
      "zh": "安裝先前的韌體映像以降級（須搭配對應版本的設定備份）。"
     }
    },
    {
     "id": "rb4",
     "text": {
      "en": "HA: choose which unit boots as primary on next reboot if roles must be restored.",
      "zh": "HA：若需恢復角色，指定下次重新開機時哪台設備以 primary 身分啟動。"
     },
     "commands": [
      "execute set-next-reboot primary",
      "execute set-next-reboot secondary"
     ]
    },
    {
     "id": "rb5",
     "text": {
      "en": "Restore the configuration backup taken before the upgrade.",
      "zh": "還原升級前取得的設定備份。"
     },
     "commands": [
      "execute restore config ftp <change-id>-fgt.conf <ftp-server> <username> <password>",
      "execute restore config tftp <change-id>-fgt.conf <tftp-server>"
     ]
    }
   ]
  }
 },
 {
  "id": "paloalto",
  "name": {
   "en": "Palo Alto Networks PAN-OS",
   "zh": "Palo Alto Networks PAN-OS"
  },
  "sections": {
   "preflight": [
    {
     "id": "pf1",
     "text": {
      "en": "Record software version, model, serial number and uptime.",
      "zh": "記錄軟體版本、型號、序號與開機時間。"
     },
     "commands": [
      "show system info"
     ]
    },
    {
     "id": "pf2",
     "text": {
      "en": "Record HA state and which peer is active / passive.",
      "zh": "記錄 HA 狀態與哪一台為 active／passive。"
     },
     "commands": [
      "show high-availability state",
      "show high-availability all"
     ]
    },
    {
     "id": "pf3",
     "text": {
      "en": "Export a named configuration snapshot and the device state.",
      "zh": "匯出具名設定快照與 device state。"
     },
     "commands": [
      "save config to <change-id>-pre-upgrade",
      "scp export configuration from <change-id>-pre-upgrade to <username>@<scp-server>:/<backup-path>/",
      "scp export device-state to <username>@<scp-server>:/<backup-path>/"
     ]
    },
    {
     "id": "pf4",
     "text": {
      "en": "Check the dynamic content (Applications and Threats) version meets the prerequisite of the target PAN-OS release.",
      "zh": "確認動態內容（Applications and Threats）版本符合目標 PAN-OS 版本的前置需求。"
     },
     "commands": [
      "request content upgrade info",
      "show system info"
     ]
    },
    {
     "id": "pf5",
     "text": {
      "en": "Check the upgrade path / intermediate base versions required by the target release.",
      "zh": "確認目標版本要求的升級路徑／中繼基礎版本。"
     },
     "commands": [
      "request system software info",
      "show system software status"
     ]
    },
    {
     "id": "pf6",
     "text": {
      "en": "Capture session, routing and GlobalProtect / IPSec tunnel baseline.",
      "zh": "擷取連線、路由與 GlobalProtect／IPSec 通道基準。"
     },
     "commands": [
      "show session info",
      "show routing route",
      "show vpn ipsec-sa"
     ]
    }
   ],
   "execute": [
    {
     "id": "ex1",
     "text": {
      "en": "Download and install the required content update first if it is a prerequisite.",
      "zh": "若為前置需求，先下載並安裝所需的內容更新。"
     },
     "commands": [
      "request content upgrade download latest",
      "request content upgrade install version latest"
     ]
    },
    {
     "id": "ex2",
     "text": {
      "en": "Download the target PAN-OS software.",
      "zh": "下載目標 PAN-OS 軟體。"
     },
     "commands": [
      "request system software download version <target-version>"
     ]
    },
    {
     "id": "ex3",
     "text": {
      "en": "HA: suspend the passive peer (or follow the documented HA upgrade order) before upgrading it.",
      "zh": "HA：升級 passive 對端前，先將其暫停（或依文件的 HA 升級順序執行）。"
     },
     "commands": [
      "request high-availability state suspend"
     ]
    },
    {
     "id": "ex4",
     "text": {
      "en": "Install the target software and reboot.",
      "zh": "安裝目標軟體並重新啟動。"
     },
     "commands": [
      "request system software install version <target-version>",
      "request restart system"
     ]
    },
    {
     "id": "ex5",
     "text": {
      "en": "HA: make the upgraded peer functional, verify sync, then fail over and upgrade the other peer.",
      "zh": "HA：讓已升級的對端恢復運作並確認同步，接著切換後升級另一台。"
     },
     "commands": [
      "request high-availability state functional",
      "show high-availability state",
      "request high-availability state suspend"
     ]
    }
   ],
   "verify": [
    {
     "id": "pv1",
     "text": {
      "en": "Confirm the new PAN-OS version and content version.",
      "zh": "確認新的 PAN-OS 版本與內容版本。"
     },
     "commands": [
      "show system info"
     ]
    },
    {
     "id": "pv2",
     "text": {
      "en": "Confirm HA state is healthy and synchronized.",
      "zh": "確認 HA 狀態健康且已同步。"
     },
     "commands": [
      "show high-availability state",
      "show high-availability all"
     ]
    },
    {
     "id": "pv3",
     "text": {
      "en": "Confirm sessions, routing, VPN / GlobalProtect tunnels match the baseline.",
      "zh": "確認連線、路由、VPN／GlobalProtect 通道與基準一致。"
     },
     "commands": [
      "show session info",
      "show routing route",
      "show vpn ipsec-sa"
     ]
    },
    {
     "id": "pv4",
     "text": {
      "en": "Review system logs for critical events since the upgrade.",
      "zh": "檢查升級後的系統日誌是否有重大事件。"
     },
     "commands": [
      "show log system severity critical",
      "show jobs all"
     ]
    }
   ],
   "rollback": [
    {
     "id": "rb1",
     "text": {
      "en": "TRIGGER: HA peers fail to synchronize or traffic is not handled by the active peer.",
      "zh": "觸發條件：HA 對端無法同步，或流量未被 active 設備正常處理。"
     }
    },
    {
     "id": "rb2",
     "text": {
      "en": "TRIGGER: Security policies, routing or VPN tunnels fail validation by the rollback cut-off.",
      "zh": "觸發條件：安全政策、路由或 VPN 通道在 Rollback 截止時間前未通過驗證。"
     }
    },
    {
     "id": "rb3",
     "text": {
      "en": "Reinstall the previous PAN-OS version and reboot.",
      "zh": "重新安裝先前的 PAN-OS 版本並重新啟動。"
     },
     "commands": [
      "request system software install version <previous-version>",
      "request restart system"
     ]
    },
    {
     "id": "rb4",
     "text": {
      "en": "Load the named configuration snapshot taken before the upgrade and commit.",
      "zh": "載入升級前的具名設定快照並 commit。"
     },
     "commands": [
      "configure",
      "load config from <change-id>-pre-upgrade",
      "commit"
     ]
    },
    {
     "id": "rb5",
     "text": {
      "en": "Import the device state backup if device-specific state must be restored.",
      "zh": "若需還原設備專屬狀態，匯入 device state 備份。"
     },
     "commands": [
      "scp import device-state from <username>@<scp-server>:/<backup-path>/<device-state-file>.tgz"
     ]
    }
   ]
  }
 },
 {
  "id": "windows",
  "name": {
   "en": "Windows Server / IIS",
   "zh": "Windows Server / IIS"
  },
  "sections": {
   "preflight": [
    {
     "id": "pf1",
     "text": {
      "en": "Create an IIS configuration backup.",
      "zh": "建立 IIS 設定備份。"
     },
     "commands": [
      "%windir%\\system32\\inetsrv\\appcmd add backup \"<change-id>-pre-patch\"",
      "%windir%\\system32\\inetsrv\\appcmd list backups"
     ]
    },
    {
     "id": "pf2",
     "text": {
      "en": "Export IIS shared configuration / copy applicationHost.config and site web.config files.",
      "zh": "匯出 IIS 共用設定／複製 applicationHost.config 與各站台 web.config。"
     },
     "commands": [
      "Export-WebConfiguration -FilePath \"C:\\Backup\\<change-id>\\iis-export.config\"",
      "Copy-Item \"$env:windir\\System32\\inetsrv\\config\\applicationHost.config\" \"C:\\Backup\\<change-id>\\applicationHost.config\"",
      "Copy-Item \"C:\\inetpub\\<site-name>\\web.config\" \"C:\\Backup\\<change-id>\\<site-name>-web.config\""
     ]
    },
    {
     "id": "pf3",
     "text": {
      "en": "Take a VM snapshot / checkpoint or confirm a current System State backup exists.",
      "zh": "建立 VM 快照／檢查點，或確認已有最新的 System State 備份。"
     },
     "commands": [
      "Checkpoint-VM -Name \"<vm-name>\" -SnapshotName \"<change-id>-pre-patch\"",
      "wbadmin get versions"
     ]
    },
    {
     "id": "pf4",
     "text": {
      "en": "Check for a pending reboot before patching.",
      "zh": "修補前檢查是否有待重新啟動狀態。"
     },
     "commands": [
      "Test-Path \"HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Component Based Servicing\\RebootPending\"",
      "Get-ItemProperty \"HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\" -Name PendingFileRenameOperations -ErrorAction SilentlyContinue"
     ]
    },
    {
     "id": "pf5",
     "text": {
      "en": "Record IIS service status, application pools, sites and bindings.",
      "zh": "記錄 IIS 服務狀態、應用程式集區、站台與繫結。"
     },
     "commands": [
      "iisreset /status",
      "%windir%\\system32\\inetsrv\\appcmd list apppool",
      "%windir%\\system32\\inetsrv\\appcmd list site",
      "Get-WebBinding"
     ]
    },
    {
     "id": "pf6",
     "text": {
      "en": "Record installed updates and OS build.",
      "zh": "記錄已安裝的更新與 OS 組建版本。"
     },
     "commands": [
      "Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 20",
      "Get-ComputerInfo -Property OsName, OsBuildNumber, OsVersion"
     ]
    }
   ],
   "execute": [
    {
     "id": "ex1",
     "text": {
      "en": "Remove the server from the load balancer / drain connections if applicable.",
      "zh": "如適用，將伺服器從負載平衡移除／排空連線。"
     }
    },
    {
     "id": "ex2",
     "text": {
      "en": "Install approved updates (WSUS / Windows Update / manual .msu packages) and record KB numbers.",
      "zh": "安裝核准的更新（WSUS／Windows Update／手動 .msu 套件）並記錄 KB 編號。"
     },
     "commands": [
      "wusa.exe \"C:\\Patches\\<update-package>.msu\" /quiet /norestart"
     ]
    },
    {
     "id": "ex3",
     "text": {
      "en": "Restart during the approved window if required.",
      "zh": "如有需要，在核准的視窗內重新啟動。"
     },
     "commands": [
      "Restart-Computer -Force"
     ]
    },
    {
     "id": "ex4",
     "text": {
      "en": "Return the server to the load balancer only after health checks pass.",
      "zh": "健康檢查通過後才將伺服器加回負載平衡。"
     }
    }
   ],
   "verify": [
    {
     "id": "pv1",
     "text": {
      "en": "Confirm IIS services are running.",
      "zh": "確認 IIS 服務正在執行。"
     },
     "commands": [
      "iisreset /status",
      "Get-Service W3SVC, WAS"
     ]
    },
    {
     "id": "pv2",
     "text": {
      "en": "Confirm all application pools and sites are started.",
      "zh": "確認所有應用程式集區與站台皆已啟動。"
     },
     "commands": [
      "%windir%\\system32\\inetsrv\\appcmd list apppool",
      "%windir%\\system32\\inetsrv\\appcmd list site"
     ]
    },
    {
     "id": "pv3",
     "text": {
      "en": "Confirm bindings / certificates and HTTP responses for each site.",
      "zh": "確認各站台的繫結／憑證與 HTTP 回應。"
     },
     "commands": [
      "Get-WebBinding",
      "Invoke-WebRequest -Uri \"<site-url>\" -UseBasicParsing | Select-Object StatusCode"
     ]
    },
    {
     "id": "pv4",
     "text": {
      "en": "Confirm updates are installed, no pending reboot remains, and check event logs for errors.",
      "zh": "確認更新已安裝、沒有待重新啟動狀態，並檢查事件記錄是否有錯誤。"
     },
     "commands": [
      "Get-HotFix -Id <KB-number>",
      "Get-WinEvent -LogName System -MaxEvents 50 | Where-Object LevelDisplayName -in \"Error\",\"Critical\""
     ]
    }
   ],
   "rollback": [
    {
     "id": "rb1",
     "text": {
      "en": "TRIGGER: Sites or application pools fail to start, or application health checks fail after patching.",
      "zh": "觸發條件：修補後站台或應用程式集區無法啟動，或應用健康檢查失敗。"
     }
    },
    {
     "id": "rb2",
     "text": {
      "en": "TRIGGER: Service not restored by the rollback cut-off, or repeated crashes / boot issues.",
      "zh": "觸發條件：服務在 Rollback 截止時間前仍未恢復，或反覆當機／開機異常。"
     }
    },
    {
     "id": "rb3",
     "text": {
      "en": "Restore the IIS configuration backup.",
      "zh": "還原 IIS 設定備份。"
     },
     "commands": [
      "%windir%\\system32\\inetsrv\\appcmd restore backup \"<change-id>-pre-patch\""
     ]
    },
    {
     "id": "rb4",
     "text": {
      "en": "Uninstall the offending update.",
      "zh": "解除安裝造成問題的更新。"
     },
     "commands": [
      "wusa.exe /uninstall /kb:<KB-number> /quiet /norestart",
      "Get-WindowsPackage -Online | Where-Object PackageName -like \"*<KB-number>*\""
     ]
    },
    {
     "id": "rb5",
     "text": {
      "en": "Revert the VM snapshot / checkpoint, or restore from System State backup if required.",
      "zh": "還原 VM 快照／檢查點，必要時從 System State 備份還原。"
     },
     "commands": [
      "Restore-VMSnapshot -VMName \"<vm-name>\" -Name \"<change-id>-pre-patch\" -Confirm:$false",
      "wbadmin start systemstaterecovery -version:<backup-version-id>"
     ]
    }
   ]
  }
 },
 {
  "id": "vmware",
  "name": {
   "en": "VMware ESXi / vCenter (vSphere)",
   "zh": "VMware ESXi / vCenter (vSphere)"
  },
  "sections": {
   "preflight": [
    {
     "id": "pf1",
     "text": {
      "en": "Run a vCenter Server Appliance (VCSA) file-based backup via VAMI (management interface on port 5480).",
      "zh": "透過 VAMI（port 5480）執行 vCenter Server Appliance (VCSA) 檔案式備份。"
     }
    },
    {
     "id": "pf2",
     "text": {
      "en": "Back up each ESXi host configuration.",
      "zh": "備份每台 ESXi 主機的設定。"
     },
     "commands": [
      "vim-cmd hostsvc/firmware/backup_config"
     ]
    },
    {
     "id": "pf3",
     "text": {
      "en": "Check cluster health, DRS / HA settings and confirm vMotion works between hosts.",
      "zh": "檢查叢集健康度、DRS／HA 設定，並確認主機之間 vMotion 正常。"
     },
     "commands": [
      "esxcli system version get",
      "esxcli software profile get",
      "vim-cmd hostsvc/hostsummary | grep -i version"
     ]
    },
    {
     "id": "pf4",
     "text": {
      "en": "Confirm servers, I/O devices and the target version are supported by the Broadcom Compatibility Guide (HCL) and Product Interoperability Matrix.",
      "zh": "依 Broadcom Compatibility Guide (HCL) 與 Product Interoperability Matrix 確認伺服器、I/O 裝置與目標版本受支援。"
     }
    },
    {
     "id": "pf5",
     "text": {
      "en": "Check EVC mode compatibility and vSAN health (Skyline Health) before upgrading.",
      "zh": "升級前檢查 EVC 模式相容性與 vSAN 健康度（Skyline Health）。"
     },
     "commands": [
      "esxcli vsan health cluster list"
     ]
    },
    {
     "id": "pf6",
     "text": {
      "en": "Record VM inventory, datastore free space and current host build numbers.",
      "zh": "記錄 VM 清單、資料存放區剩餘空間與目前主機組建版本。"
     },
     "commands": [
      "vim-cmd vmsvc/getallvms",
      "esxcli storage filesystem list"
     ]
    }
   ],
   "execute": [
    {
     "id": "ex1",
     "text": {
      "en": "Upgrade vCenter Server first (follow the documented vCenter upgrade / migration procedure).",
      "zh": "先升級 vCenter Server（依文件的 vCenter 升級／移轉程序）。"
     }
    },
    {
     "id": "ex2",
     "text": {
      "en": "Put one host into Maintenance Mode after evacuating VMs with vMotion.",
      "zh": "以 vMotion 移走 VM 後，將一台主機進入維護模式。"
     },
     "commands": [
      "vim-cmd hostsvc/maintenance_mode_enter"
     ]
    },
    {
     "id": "ex3",
     "text": {
      "en": "Upgrade the ESXi host (Lifecycle Manager baseline / image, or CLI profile update) and reboot.",
      "zh": "升級 ESXi 主機（Lifecycle Manager 基準／映像，或 CLI profile 更新）並重新啟動。"
     },
     "commands": [
      "esxcli software sources profile list -d <depot-or-offline-bundle>.zip",
      "esxcli software profile update -d /vmfs/volumes/<datastore>/<offline-bundle>.zip -p <profile-name>"
     ]
    },
    {
     "id": "ex4",
     "text": {
      "en": "Exit Maintenance Mode, verify the host, then continue host by host.",
      "zh": "結束維護模式並驗證主機，再逐台繼續。"
     },
     "commands": [
      "vim-cmd hostsvc/maintenance_mode_exit"
     ]
    },
    {
     "id": "ex5",
     "text": {
      "en": "Upgrade VMware Tools / VM hardware compatibility only after all hosts are upgraded and stable.",
      "zh": "所有主機升級完成且穩定後，才升級 VMware Tools／VM 硬體相容性。"
     }
    }
   ],
   "verify": [
    {
     "id": "pv1",
     "text": {
      "en": "Confirm ESXi build and vCenter version after the upgrade.",
      "zh": "確認升級後的 ESXi 組建與 vCenter 版本。"
     },
     "commands": [
      "esxcli system version get",
      "vmware -vl"
     ]
    },
    {
     "id": "pv2",
     "text": {
      "en": "Confirm all hosts are connected, not in Maintenance Mode, and cluster HA / DRS are healthy.",
      "zh": "確認所有主機已連線、未處於維護模式，且叢集 HA／DRS 健康。"
     },
     "commands": [
      "vim-cmd hostsvc/hostsummary | grep -i connection"
     ]
    },
    {
     "id": "pv3",
     "text": {
      "en": "Confirm vSAN health and datastore accessibility.",
      "zh": "確認 vSAN 健康度與資料存放區可存取。"
     },
     "commands": [
      "esxcli vsan health cluster list",
      "esxcli storage filesystem list"
     ]
    },
    {
     "id": "pv4",
     "text": {
      "en": "Confirm VMs are powered on and reachable, and vMotion works.",
      "zh": "確認 VM 已開機且可連線，vMotion 正常。"
     },
     "commands": [
      "vim-cmd vmsvc/getallvms"
     ]
    }
   ],
   "rollback": [
    {
     "id": "rb1",
     "text": {
      "en": "TRIGGER: vCenter services fail to start or hosts cannot be managed after the upgrade.",
      "zh": "觸發條件：升級後 vCenter 服務無法啟動或主機無法管理。"
     }
    },
    {
     "id": "rb2",
     "text": {
      "en": "TRIGGER: Host fails to boot, or vSAN / cluster health is degraded by the rollback cut-off.",
      "zh": "觸發條件：主機無法開機，或 vSAN／叢集健康度在 Rollback 截止時間前仍處於降級狀態。"
     }
    },
    {
     "id": "rb3",
     "text": {
      "en": "VCSA: restore from the file-based backup by deploying a new appliance with the restore option.",
      "zh": "VCSA：部署新的應用裝置並選擇還原選項，從檔案式備份還原。"
     }
    },
    {
     "id": "rb4",
     "text": {
      "en": "ESXi: reboot the host and press Shift+R at the boot loader to boot the recovery (previous) bootbank.",
      "zh": "ESXi：重新啟動主機，在開機載入程式畫面按 Shift+R，以復原（先前）bootbank 開機。"
     }
    },
    {
     "id": "rb5",
     "text": {
      "en": "Restore ESXi host configuration if needed (host in Maintenance Mode).",
      "zh": "必要時還原 ESXi 主機設定（主機須處於維護模式）。"
     },
     "commands": [
      "vim-cmd hostsvc/firmware/restore_config /tmp/configBundle-<host>.tgz"
     ]
    }
   ]
  }
 }
];

export const VENDOR_IDS: VendorId[] = VENDORS.map((v) => v.id);
