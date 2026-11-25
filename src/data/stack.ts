export type StackCategory =
  | 'sistemas' | 'contenedores' | 'automatizacion' | 'virtualizacion'
  | 'seguridad' | 'monitorizacion' | 'red' | 'aplicaciones';

/** Tools I work with. Descriptions live in i18n under `techstack.item.<id>.desc`. */
export const stack: { id: string; name: string; category: StackCategory }[] = [
  { id: 'linux', name: 'Linux', category: 'sistemas' },
  { id: 'docker', name: 'Docker / k3s', category: 'contenedores' },
  { id: 'ansible', name: 'Ansible / Terraform', category: 'automatizacion' },
  { id: 'proxmox', name: 'Proxmox / VMware', category: 'virtualizacion' },
  { id: 'wazuh', name: 'Wazuh / Suricata', category: 'seguridad' },
  { id: 'grafana', name: 'Grafana / Prometheus', category: 'monitorizacion' },
  { id: 'opnsense', name: 'OPNsense', category: 'red' },
  { id: 'uptimekuma', name: 'Uptime Kuma / ERPNext', category: 'aplicaciones' },
];
