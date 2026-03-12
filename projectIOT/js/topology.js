import { 
    auth, 
    onDevicesUpdate, 
    onAttackTargetUpdate
} from "./firebaseclient.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const ADMIN_EMAIL = "guy22azoulay@gmail.com";

// --- Graph Visualization Setup ---
const container = document.getElementById("topology-network");
const centralRouterId = "central_router";

const nodes = new vis.DataSet([
    {
        id: centralRouterId,
        label: "GATEWAY",
        shape: "icon",
        icon: {
            face: "'Font Awesome 6 Free'",
            code: "\uf233", // router icon
            size: 60,
            color: "#00ffcc",
            weight: "900"
        },
        font: { color: "#00ffcc", face: "monospace", size: 16 }
    }
]);

const edges = new vis.DataSet([]);

const data = { nodes, edges };
const options = {
    physics: {
        enabled: true,
        barnesHut: {
            gravitationalConstant: -2000,
            centralGravity: 0.1,
            springLength: 150,
            springConstant: 0.05,
        }
    },
    edges: {
        color: { color: "rgba(0, 255, 204, 0.4)", highlight: "#fca311" },
        width: 2,
        smooth: { type: "continuous" }
    },
    interaction: {
        hover: true,
        tooltipDelay: 200,
    }
};

let network = null;

// Helper to deduce icon code (FontAwesome 6 unicode) for different types of devices
function getIconForDevice(nameOrVendor) {
    const n = nameOrVendor.toLowerCase();
    if (n.includes("apple") || n.includes("iphone") || n.includes("phone")) {
        return "\uf3ce"; // mobile
    }
    if (n.includes("tv") || n.includes("chromecast")) {
        return "\uf26c"; // tv
    }
    if (n.includes("laptop") || n.includes("mac")) {
        return "\uf109"; // laptop
    }
    if (n.includes("desktop") || n.includes("pc") || n.includes("windows")) {
        return "\uf108"; // desktop
    }
    return "\uf10b"; // generic tablet/mobile as default
}

function initTopology() {
    if(!network) {
        network = new vis.Network(container, data, options);
    }
    
    // Listen to Firebase Devices
    onDevicesUpdate((devicesData) => {
        if (!devicesData) return;
        
        let activeDeviceIds = [];

        Object.entries(devicesData).forEach(([key, dev]) => {
            if (!dev.mac) return;
            const devId = dev.mac; // Use MAC as unique node ID
            activeDeviceIds.push(devId);
            
            const hasCustomName = (dev.customName && dev.customName !== "" && dev.customName !== "Unknown");
            const labelText = hasCustomName ? `${dev.customName}\n${dev.ip}` : `${dev.vendor || 'Unknown'}\n${dev.ip}`;
            const searchString = hasCustomName ? dev.customName : (dev.vendor || "");
            
            const iconCode = getIconForDevice(searchString);
            const nodeColor = hasCustomName ? "#fca311" : "#00ffcc";

            const nodeProperties = {
                id: devId,
                label: labelText,
                shape: "icon",
                icon: {
                    face: "'Font Awesome 6 Free'",
                    code: iconCode,
                    size: 40,
                    color: nodeColor,
                    weight: "900"
                },
                font: { color: nodeColor, face: "monospace", size: 12 }
            };

            // Add or update Node
            try {
                if (!nodes.get(devId)) {
                    nodes.add(nodeProperties);
                } else {
                    nodes.update(nodeProperties);
                }
            } catch (err) {
                console.warn(err);
            }

            // Ensure Edge exists from router to device
            const edgeId = `${centralRouterId}-to-${devId}`;
            try {
                if (!edges.get(edgeId)) {
                    edges.add({
                        id: edgeId,
                        from: centralRouterId,
                        to: devId
                    });
                }
            } catch (err) {
                console.warn(err);
            }
        });

        // Cleanup stale nodes
        const currentNodes = nodes.getIds();
        currentNodes.forEach(id => {
            if (id !== centralRouterId && !activeDeviceIds.includes(id)) {
                nodes.remove(id);
                // Also remove corresponding edge
                edges.remove(`${centralRouterId}-to-${id}`);
            }
        });
    });

    // Listen to Attack Target to highlight edge
    onAttackTargetUpdate((targetMac) => {
        // Reset all edges first
        const allEdges = edges.getIds();
        allEdges.forEach(id => {
            edges.update({
                id: id,
                color: { color: "rgba(0, 255, 204, 0.4)", highlight: "#fca311" },
                width: 2,
                shadow: false
            });
        });

        if (targetMac && targetMac !== "NONE") {
            const edgeId = `${centralRouterId}-to-${targetMac}`;
            if (edges.get(edgeId)) {
                edges.update({
                    id: edgeId,
                    color: { color: "#ff3333", highlight: "#ff3333" },
                    width: 4,
                    shadow: {
                        enabled: true,
                        color: '#ff3333',
                        size: 15,
                        x: 0,
                        y: 0
                    }
                });
            }
        }
    });
}

// Ensure page is protected and load the logic
onAuthStateChanged(auth, (user) => {
    if (user && user.email === ADMIN_EMAIL) {
        // Init graphs only if user is authorized admin
        initTopology();
    } else {
        // If not admin, redirect or show message
        const container = document.querySelector('.radar-container') || document.body;
        container.innerHTML = `
            <div style="text-align:center; padding: 50px 20px;">
                <h2 style="color:#ff3333; margin-bottom:15px;"><i class="fas fa-lock"></i> גישה נדחתה</h2>
                <p style="color:#fff;">עליך להיות מחובר כמנהל (Admin) על מנת לצפות בטופולוגיית הרשת.</p>
                <a href="index.html" class="scan-btn" style="display:inline-block; margin-top:20px; width:auto;">חזור לעמוד הבית</a>
            </div>
        `;
    }
});
