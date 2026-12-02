const fs = require('fs');
const path = require('path');

const iconMappings = [
	['credentials/rinwllcApi.svg', 'dist/credentials/rinwllcApi.svg'],
	['nodes/Rinwllc/rinwllc.svg', 'dist/nodes/Rinwllc/rinwllc.svg'],
	['nodes/RinwllcTrigger/rinwllcTrigger.svg', 'dist/nodes/RinwllcTrigger/rinwllcTrigger.svg'],
	['nodes/RinwllcFlowTrigger/rinwllcFlowTrigger.svg', 'dist/nodes/RinwllcFlowTrigger/rinwllcFlowTrigger.svg'],
	['credentials/rinwKpiApi.svg', 'dist/credentials/rinwKpiApi.svg'],
	['nodes/RinwKpi/rinwKpi.svg', 'dist/nodes/RinwKpi/rinwKpi.svg'],
	['nodes/RinwKpiTrigger/rinwKpiTrigger.svg', 'dist/nodes/RinwKpiTrigger/rinwKpiTrigger.svg'],
];

for (const [source, destination] of iconMappings) {
	const sourcePath = path.resolve(__dirname, '..', source);
	const destinationPath = path.resolve(__dirname, '..', destination);

	fs.mkdirSync(path.dirname(destinationPath), { recursive: true });
	fs.copyFileSync(sourcePath, destinationPath);
}