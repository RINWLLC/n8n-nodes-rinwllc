const fs = require('fs');
const path = require('path');

const iconMappings = [
	['credentials/rinwllcApi.svg', 'dist/credentials/rinwllcApi.svg'],
	['credentials/rinwllcApi.dark.svg', 'dist/credentials/rinwllcApi.dark.svg'],
	['nodes/Rinwllc/rinwllc.svg', 'dist/nodes/Rinwllc/rinwllc.svg'],
	['nodes/Rinwllc/rinwllc.dark.svg', 'dist/nodes/Rinwllc/rinwllc.dark.svg'],
	['nodes/RinwllcTrigger/rinwllcTrigger.svg', 'dist/nodes/RinwllcTrigger/rinwllcTrigger.svg'],
	['nodes/RinwllcTrigger/rinwllcTrigger.dark.svg', 'dist/nodes/RinwllcTrigger/rinwllcTrigger.dark.svg'],
	['nodes/RinwllcFlowTrigger/rinwllcFlowTrigger.svg', 'dist/nodes/RinwllcFlowTrigger/rinwllcFlowTrigger.svg'],
	['nodes/RinwllcFlowTrigger/rinwllcFlowTrigger.dark.svg', 'dist/nodes/RinwllcFlowTrigger/rinwllcFlowTrigger.dark.svg'],
	['credentials/rinwKpiApi.svg', 'dist/credentials/rinwKpiApi.svg'],
	['credentials/rinwKpiApi.dark.svg', 'dist/credentials/rinwKpiApi.dark.svg'],
	['nodes/RinwKpi/rinwKpi.svg', 'dist/nodes/RinwKpi/rinwKpi.svg'],
	['nodes/RinwKpi/rinwKpi.dark.svg', 'dist/nodes/RinwKpi/rinwKpi.dark.svg'],
	['nodes/RinwKpiTrigger/rinwKpiTrigger.svg', 'dist/nodes/RinwKpiTrigger/rinwKpiTrigger.svg'],
	['nodes/RinwKpiTrigger/rinwKpiTrigger.dark.svg', 'dist/nodes/RinwKpiTrigger/rinwKpiTrigger.dark.svg'],
	['nodes/RinwTrigger/rinwTrigger.svg', 'dist/nodes/RinwTrigger/rinwTrigger.svg'],
	['nodes/RinwTrigger/rinwTrigger.dark.svg', 'dist/nodes/RinwTrigger/rinwTrigger.dark.svg'],
	['nodes/RinwTrigger/RinwTrigger.node.json', 'dist/nodes/RinwTrigger/RinwTrigger.node.json'],
];

for (const [source, destination] of iconMappings) {
	const sourcePath = path.resolve(__dirname, '..', source);
	const destinationPath = path.resolve(__dirname, '..', destination);

	fs.mkdirSync(path.dirname(destinationPath), { recursive: true });
	fs.copyFileSync(sourcePath, destinationPath);
}